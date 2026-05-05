
import React, { useState } from 'react';
import { UserProfile, Role } from '../types';
import { USERS_DB } from '../constants';
import { Eye, EyeOff, GraduationCap, Lock, Mail, Loader2, ArrowLeft, CheckCircle, AlertOctagon, Settings } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useConfirm } from '../contexts/ConfirmContext';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { OTPVerification } from './OTPVerification';

interface LoginPageProps {
  onLogin: (user: UserProfile) => void;
  onOpenSettings: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onOpenSettings }) => {
  const { t, language } = useLanguage();
  const { alert: showAlert } = useConfirm();
  const [view, setView] = useState<'LOGIN' | 'FORGOT' | 'VERIFY_PENDING' | 'OTP_RESET' | 'NEW_PASSWORD'>('LOGIN');
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Verification Pending State
  const [pendingUser, setPendingUser] = useState<UserProfile | null>(null);

  // Helper to get user password (from localStorage or default studentId)
  const getUserPassword = (user: UserProfile) => {
    const savedPasswords = JSON.parse(localStorage.getItem('user_passwords') || '{}');
    return savedPasswords[user.email.toLowerCase()] || user.studentId;
  };

  // Mock Backend Login Logic
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
        // 1. Validation for UEL emails
        if (!email.includes('@st.uel.edu.vn') && !email.includes('@student.edu.vn') && !email.includes('@uel.edu.vn')) {
             setError(language === 'vi' ? 'Email phải là địa chỉ trường hợp lệ (@uel.edu.vn, @st.uel.edu.vn)' : 'Email must be a valid school address (@uel.edu.vn, @st.uel.edu.vn)');
             setIsLoading(false);
             return;
        }

        // 2. Find User in Mock DB
        const user = USERS_DB.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!user) {
            setError(language === 'vi' ? 'Không tìm thấy người dùng. Vui lòng liên hệ quản trị viên.' : 'User not found. Please contact administration.');
            setIsLoading(false);
            return;
        }

        if (user.isLocked) {
            setError(language === 'vi' ? 'Tài khoản này đã bị khóa do hoạt động nghi ngờ.' : 'This account has been locked due to suspicious activity.');
            setIsLoading(false);
            return;
        }

        // 3. Check Password (Mocking: Check localStorage or default to StudentID)
        const correctPassword = getUserPassword(user);
        if (password !== correctPassword) {
            setError(language === 'vi' ? 'Mật khẩu không chính xác.' : 'Incorrect password.');
            setIsLoading(false);
            return;
        }

        // 4. CHECK FIRST TIME LOGIN / VERIFICATION
        if (user.isVerified === false) {
            setPendingUser(user);
            setView('VERIFY_PENDING');
            setIsLoading(false);
            return;
        }

        // Success
        onLogin(user);
        setIsLoading(false);
    }, 1000);
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const userEmail = user.email || '';
      
      // Validate uel.edu.vn domain
      if (!userEmail.toLowerCase().endsWith('uel.edu.vn')) {
        await auth.signOut();
        setError(language === 'vi' 
          ? 'Chỉ tài khoản email có đuôi uel.edu.vn mới được phép đăng nhập.' 
          : 'Only email accounts ending with uel.edu.vn are allowed to log in.');
        setIsLoading(false);
        return;
      }
      
      // Construct UserProfile from Firebase user
      const isAdmin = userEmail.toLowerCase() === 'nhidqk24411@st.uel.edu.vn';
      
      const userProfile: UserProfile = {
        id: user.uid,
        name: user.displayName || 'User',
        email: userEmail,
        phone: user.phoneNumber || '',
        studentId: userEmail.split('@')[0] || 'G-USER', // Fallback for studentId
        avatarUrl: user.photoURL || `https://ui-avatars.com/api/?background=random&name=${user.displayName || 'User'}`,
        joinedDate: new Date().toISOString(),
        role: isAdmin ? 'ADMIN' : 'USER',
        isVerified: true
      };
      
      onLogin(userProfile);
    } catch (err: any) {
      console.error("Google Login Error:", err);
      if (err.code === 'auth/unauthorized-domain') {
        const currentDomain = window.location.hostname;
        const consoleUrl = 'https://console.firebase.google.com/project/unifind-ai/authentication/settings';
        
        setError(language === 'vi' 
          ? `Lỗi: Tên miền "${currentDomain}" chưa được cấp quyền. Bạn cần truy cập Firebase Console và thêm nó vào mục "Authorized domains".` 
          : `Error: Domain "${currentDomain}" is not authorized. You must add it to "Authorized domains" in the Firebase Console.`);
          
        console.log("Current Domain:", currentDomain);
        console.log("Firebase Console Settings:", consoleUrl);
      } else {
        setError(err.message || (language === 'vi' ? 'Đăng nhập bằng Google thất bại' : 'Failed to login with Google'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setTimeout(() => {
          if (!forgotEmail.includes('@st.uel.edu.vn') && !forgotEmail.includes('@student.edu.vn') && !forgotEmail.includes('@uel.edu.vn')) {
              setError(language === 'vi' ? 'Vui lòng nhập địa chỉ email trường hợp lệ (@uel.edu.vn, @st.uel.edu.vn).' : 'Please enter a valid school email address (@uel.edu.vn, @st.uel.edu.vn).');
              setIsLoading(false);
              return;
          }
          
          // Transition to OTP verification instead of just alert
          setView('OTP_RESET');
          setIsLoading(false);
      }, 1000);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();

    const hasUpperCase = /[A-Z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(newPassword);
    const isLengthValid = newPassword.length >= 8;

    if (!isLengthValid || !hasUpperCase || !hasNumber || !hasSpecialChar) {
        setError(language === 'vi' 
            ? 'Mật khẩu phải có ít nhất 8 ký tự, bao gồm 1 chữ hoa, 1 số và 1 ký tự đặc biệt.' 
            : 'Password must be at least 8 characters long, including 1 uppercase letter, 1 number, and 1 special character.');
        return;
    }

    if (newPassword !== confirmPassword) {
        setError(language === 'vi' ? 'Mật khẩu không khớp.' : 'Passwords do not match.');
        return;
    }
    setIsLoading(true);
    setTimeout(() => {
        // Save to localStorage
        const savedPasswords = JSON.parse(localStorage.getItem('user_passwords') || '{}');
        savedPasswords[forgotEmail.toLowerCase()] = newPassword;
        localStorage.setItem('user_passwords', JSON.stringify(savedPasswords));

        showAlert(language === 'vi' ? "Thành công" : "Success", language === 'vi' ? 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.' : 'Password reset successful! You can now login with your new password.');
        setView('LOGIN');
        setIsLoading(false);
        setPassword(''); // Clear old password
        setNewPassword('');
        setConfirmPassword('');
    }, 1500);
  };

  return (
  <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
    
    {/* ✅ Background Image */}
    <img
      src="https://i.postimg.cc/SKfbbzgR/Toa-nha-hoc-tap-B1-va-toa-nha-thu-vien-B2-UEL.jpg"
      alt=""
      className="absolute inset-0 w-full h-full object-cover object-center"
      referrerPolicy="no-referrer"
    />

    {/* ✅ Overlay tối để chữ dễ đọc */}
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

    {/* ✅ Nút Settings */}
    <button 
      onClick={onOpenSettings} 
      className="absolute top-6 right-6 p-2 text-white/30 hover:text-white bg-black/20 hover:bg-black/40 rounded-full transition z-50 backdrop-blur-sm border border-white/5"
      title={t.nav.settings}
    >
      <Settings className="w-6 h-6" />
    </button>

       <div className="w-full max-w-md bg-brand-800/80 backdrop-blur-md border border-brand-700 rounded-2xl shadow-2xl overflow-hidden z-10">
            {/* Header */}
            <div className="p-8 text-center border-b border-brand-700 bg-brand-900/50">
                  <div className="bg-white w-20 h-20 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-brand-500/20 p-2">
                     <img 
                        src="https://upload.wikimedia.org/wikipedia/commons/8/88/Logo_Tr%C6%B0%E1%BB%9Dng_%C4%90%E1%BA%A1i_h%E1%BB%8Dc_kinh_t%E1%BA%BF_-_Lu%E1%BA%ADt_%28UEL%29%2C_%C4%90HQG-HCM%2C_220px.png?_=20231026090505" 
                        alt="UEL Logo" 
                        className="h-16 w-auto object-contain"
                        referrerPolicy="no-referrer"
                    />
                  </div>
                 <h1 className="text-2xl font-bold text-white">
                     {view === 'LOGIN' && t.auth.welcome}
                     {view === 'FORGOT' && t.auth.resetTitle}
                     {view === 'VERIFY_PENDING' && t.auth.verifyTitle}
                     {view === 'OTP_RESET' && (language === 'vi' ? 'Xác thực đặt lại mật khẩu' : 'Reset Password Verification')}
                     {view === 'NEW_PASSWORD' && (language === 'vi' ? 'Đặt lại mật khẩu mới' : 'Set New Password')}
                 </h1>
                 <p className="text-gray-400 text-sm mt-1">
                     {view === 'LOGIN' && t.auth.loginSubtitle}
                     {view === 'FORGOT' && t.auth.resetSubtitle}
                     {view === 'VERIFY_PENDING' && t.auth.verifySubtitle}
                     {view === 'OTP_RESET' && (language === 'vi' ? 'Vui lòng nhập mã OTP để tiếp tục' : 'Please enter OTP to continue')}
                     {view === 'NEW_PASSWORD' && (language === 'vi' ? 'Nhập mật khẩu mới cho tài khoản của bạn' : 'Enter a new password for your account')}
                 </p>
            </div>

            {/* LOGIN FORM */}
            {view === 'LOGIN' && (
                <form onSubmit={handleLogin} className="p-8 space-y-6">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 text-red-700 bg-red-50 font-medium text-sm flex flex-col gap-3 animate-fade-in">
                            <div className="flex items-start gap-2">
                                <AlertOctagon className="w-5 h-5 mt-0.5 flex-shrink-0" /> 
                                <span className="whitespace-pre-line leading-relaxed">{error}</span>
                            </div>
                            {(error.includes('Authorized domains') || error.includes('unauthorized-domain')) && (
                                <div className="mt-2 pt-3 border-t border-red-200 space-y-3">
                                    <p className="text-xs font-bold text-red-800 uppercase tracking-wider">
                                        {language === 'vi' ? 'Hướng dẫn khắc phục:' : 'How to fix:'}
                                    </p>
                                    <div className="flex flex-col gap-2">
                                        <p className="text-[11px] text-gray-600">
                                            {language === 'vi' 
                                              ? '1. Sao chép tên miền bên dưới:' 
                                              : '1. Copy the domain below:'}
                                        </p>
                                        <div className="flex items-center justify-between bg-white p-2 rounded border border-red-200 shadow-inner">
                                            <code className="text-[11px] font-mono select-all text-brand-700">{window.location.hostname}</code>
                                            <button 
                                                type="button"
                                                onClick={() => navigator.clipboard.writeText(window.location.hostname)}
                                                className="text-[10px] text-brand-600 hover:text-brand-700 font-bold uppercase"
                                            >
                                                {language === 'vi' ? 'Sao chép' : 'Copy'}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <p className="text-[11px] text-gray-600">
                                            {language === 'vi' 
                                              ? '2. Truy cập Firebase Console và thêm vào "Authorized domains":' 
                                              : '2. Go to Firebase Console and add to "Authorized domains":'}
                                        </p>
                                        <a 
                                            href="https://console.firebase.google.com/project/unifind-ai/authentication/settings" 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-white bg-brand-600 hover:bg-brand-700 px-3 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
                                        >
                                            {language === 'vi' ? 'Mở Cài đặt Firebase' : 'Open Firebase Settings'}
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">{t.auth.emailLabel}</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-500 group-focus-within:text-brand-600 transition" />
                            </div>
                            <input 
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="mssv@st.uel.edu.vn"
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition shadow-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">{t.auth.passwordLabel}</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-brand-600 transition" />
                            </div>
                            <input 
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={language === 'vi' ? 'Mật khẩu của bạn' : 'Your password'}
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 pl-10 pr-12 text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition shadow-sm"
                            />
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-brand-600 transition"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        <div className="flex justify-end">
                            <button 
                                type="button" 
                                onClick={() => { setView('FORGOT'); setError(''); }}
                                className="text-xs text-brand-400 hover:text-brand-300 hover:underline"
                            >
                                {t.auth.forgot}
                            </button>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-brand-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t.auth.signIn}
                    </button>

                    <div className="relative flex items-center justify-center py-2">
                        <div className="border-t border-gray-300 w-full"></div>
                        <div className="absolute bg-brand-800 px-2 text-xs text-gray-500 uppercase tracking-wider">
                            {language === 'vi' ? 'Hoặc' : 'Or'}
                        </div>
                    </div>

                    <button 
                        type="button" 
                        onClick={handleGoogleLogin}
                        disabled={isLoading}
                        className="w-full bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 rounded-xl border border-gray-300 shadow-sm transition-all active:scale-95 flex items-center justify-center gap-3"
                    >
                        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
                        {language === 'vi' ? 'Đăng nhập bằng Google' : 'Sign in with Google'}
                    </button>
                    
                </form>
            )}

            {/* FORGOT PASSWORD FORM */}
            {view === 'FORGOT' && (
                <div className="p-8 pt-4">
                    {!resetSent ? (
                        <form onSubmit={handleForgotPassword} className="space-y-6">
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 text-red-200 text-sm flex items-center gap-2 animate-fade-in">
                                    <Lock className="w-4 h-4" /> {error}
                                </div>
                            )}
                            <div className="bg-brand-900/50 p-4 rounded-lg border border-brand-700 mb-4">
                                <p className="text-sm text-gray-300">
                                    {language === 'vi' 
                                      ? 'Nhập địa chỉ email sinh viên của bạn. Chúng tôi sẽ gửi cho bạn một liên kết xác minh để đặt lại mật khẩu.' 
                                      : 'Enter your student email address. We will send you a verification link to reset your password.'}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300 ml-1">{t.auth.emailLabel}</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Mail className="h-5 w-5 text-gray-500 group-focus-within:text-brand-600 transition" />
                                    </div>
                                    <input 
                                        type="email"
                                        required
                                        value={forgotEmail}
                                        onChange={(e) => setForgotEmail(e.target.value)}
                                        placeholder="mssv@st.uel.edu.vn"
                                        className="w-full bg-white border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition shadow-sm"
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-brand-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t.auth.sendLink}
                            </button>
                        </form>
                    ) : (
                        <div className="text-center space-y-4 animate-fade-in">
                            <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/50">
                                <CheckCircle className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-bold text-white">{t.auth.checkEmail}</h3>
                            <p className="text-gray-300 text-sm">
                                {t.auth.emailSentTo} <br/>
                                <span className="font-bold text-white">{forgotEmail}</span>
                            </p>
                            <div className="p-3 bg-brand-900/50 rounded border border-brand-700 text-xs text-gray-400">
                                {language === 'vi' 
                                  ? 'Hãy nhớ kiểm tra thư mục thư rác nếu bạn không thấy nó trong vòng vài phút.' 
                                  : "Be sure to check your spam folder if you don't see it within a few minutes."}
                            </div>
                        </div>
                    )}

                    <button 
                        onClick={() => { setView('LOGIN'); setResetSent(false); setForgotEmail(''); }}
                        className="mt-6 w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white transition py-2"
                    >
                        <ArrowLeft className="w-4 h-4" /> {t.auth.back}
                    </button>
                </div>
            )}

            {/* FIRST TIME LOGIN VERIFICATION PENDING */}
            {view === 'VERIFY_PENDING' && (
                <div className="p-8 pt-4 text-center space-y-6 animate-fade-in">
                    <div className="w-20 h-20 bg-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/50 animate-pulse">
                        <Mail className="w-10 h-10" />
                    </div>
                    
                    <div>
                        <h3 className="text-xl font-bold text-white mb-2">{t.auth.activationRequired}</h3>
                        <p className="text-gray-300 text-sm">
                            {t.auth.firstTimeMsg}
                        </p>
                    </div>

                    <div className="bg-brand-900/50 p-4 rounded-lg border border-brand-700 text-left">
                        <p className="text-xs text-gray-400 mb-1">Email sent to:</p>
                        <p className="text-white font-bold text-sm">{pendingUser?.email}</p>
                    </div>
                    
                    <div className="space-y-3">
                         <button 
                            onClick={() => {
                                if (pendingUser) {
                                    const verifiedUser = { ...pendingUser, isVerified: true };
                                    showAlert(language === 'vi' ? "Thành công" : "Success", "Xác thực thành công! Đang đăng nhập...");
                                    onLogin(verifiedUser);
                                }
                            }}
                            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            <CheckCircle className="w-4 h-4" /> {t.auth.clickedLink}
                        </button>
                         <p className="text-[10px] text-gray-500 italic">
                            {language === 'vi' ? '(Mô phỏng: Nhấp vào đây sẽ xác thực bạn)' : '(Simulation: Clicking this will authenticate you)'}
                        </p>
                    </div>

                    <button 
                        onClick={() => { setView('LOGIN'); setPendingUser(null); }}
                        className="mt-4 w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white transition py-2"
                    >
                        <ArrowLeft className="w-4 h-4" /> {t.auth.return}
                    </button>
                </div>
            )}

            {/* OTP RESET PASSWORD VIEW */}
            {view === 'OTP_RESET' && (
                <div className="p-8 pt-4 space-y-6 animate-fade-in">
                    <OTPVerification 
                        language={language} 
                        email={forgotEmail}
                        onVerified={() => {
                            setView('NEW_PASSWORD');
                            setError('');
                        }} 
                    />

                    <button 
                        onClick={() => { setView('FORGOT'); setError(''); }}
                        className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white transition py-2"
                    >
                        <ArrowLeft className="w-4 h-4" /> {t.auth.back}
                    </button>
                </div>
            )}

            {/* NEW PASSWORD FORM */}
            {view === 'NEW_PASSWORD' && (
                <form onSubmit={handleResetPassword} className="p-8 space-y-6 animate-fade-in">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 text-red-200 text-sm flex items-center gap-2">
                            <AlertOctagon className="w-4 h-4" /> {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">{language === 'vi' ? 'Mật khẩu mới' : 'New Password'}</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-brand-600 transition" />
                            </div>
                            <input 
                                type={showResetPassword ? "text" : "password"}
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 pl-10 pr-12 text-black focus:outline-none focus:ring-2 focus:ring-brand-600 transition shadow-sm"
                            />
                            <button 
                                type="button"
                                onClick={() => setShowResetPassword(!showResetPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-brand-600 transition"
                            >
                                {showResetPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">{language === 'vi' ? 'Xác nhận mật khẩu' : 'Confirm Password'}</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-500 group-focus-within:text-brand-600 transition" />
                            </div>
                            <input 
                                type={showResetPassword ? "text" : "password"}
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-white border border-gray-300 rounded-xl py-3 pl-10 pr-12 text-black focus:outline-none focus:ring-2 focus:ring-brand-600 transition shadow-sm"
                            />
                            <button 
                                type="button"
                                onClick={() => setShowResetPassword(!showResetPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-brand-600 transition"
                            >
                                {showResetPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (language === 'vi' ? 'Cập nhật mật khẩu' : 'Update Password')}
                    </button>
                </form>
            )}

            <div className="bg-brand-900/50 p-4 text-center border-t border-brand-700">
                <p className="text-xs text-gray-500">
                    {t.auth.defaultPassMsg} <br/>
                    {language === 'vi' ? 'Liên hệ Phòng Đào tạo nếu bạn không thể đăng nhập.' : 'Contact Academic Affairs if you cannot login.'}
                </p>
            </div>
       </div>
    </div>
  );
};
