
import React, { useState } from 'react';
import { Loader2, ShieldCheck, Send, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';

interface OTPVerificationProps {
  onVerified: () => void;
  language: 'vi' | 'en';
  email?: string;
}

export const OTPVerification: React.FC<OTPVerificationProps> = ({ onVerified, language, email }) => {
  const [otp, setOtp] = useState('');
  const [systemOtp, setSystemOtp] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST');

  const fetchOtp = async () => {
    setIsLoading(true);
    setError('');
    try {
      const baseUrl = 'https://script.google.com/macros/s/AKfycbzukDed99snanb3ZYGdczmtobRApiwKXJRrMsTJyhp9LXv_wgvrlmULrPnSRwzMSMz1/exec';
      const url = new URL(baseUrl);
      if (email) {
        url.searchParams.append('email', email.trim());
      }

      // Use a simple fetch without custom headers to minimize CORS issues
      const response = await fetch(url.toString(), {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        redirect: 'follow'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const textData = await response.text();
      console.log('Raw OTP response:', textData);
      
      let data;
      try {
        data = JSON.parse(textData);
      } catch (e) {
        // If not JSON, maybe it's just the plain text OTP
        if (textData && textData.trim().length > 0 && !textData.trim().startsWith('<')) {
          setSystemOtp(textData.trim());
          setStep('VERIFY');
          return;
        }
        throw new Error('Response is not valid JSON and not a plain OTP');
      }
      
      if (data && data.status === 'error') {
        throw new Error(data.message || 'Unknown error from server');
      } else if (data && data.error) {
        throw new Error(data.error);
      } else if (data && data.otp) {
        setSystemOtp(data.otp.toString());
        setStep('VERIFY');
      } else if (data && data.OTP) {
        setSystemOtp(data.OTP.toString());
        setStep('VERIFY');
      } else if (data && data.code) {
        setSystemOtp(data.code.toString());
        setStep('VERIFY');
      } else if (data && data.data && data.data.otp) {
        setSystemOtp(data.data.otp.toString());
        setStep('VERIFY');
      } else if (data && data.data) {
        setSystemOtp(data.data.toString());
        setStep('VERIFY');
      } else if (typeof data === 'string' || typeof data === 'number') {
        setSystemOtp(data.toString());
        setStep('VERIFY');
      } else {
        console.error('Parsed JSON does not contain expected fields:', data);
        throw new Error('Invalid response format');
      }
    } catch (err: any) {
      console.error('Error fetching OTP:', err);
      
      // Provide more specific error message for "Failed to fetch" (usually CORS)
      if (err.message === 'Failed to fetch') {
        setError(language === 'vi' 
          ? 'Lỗi kết nối (CORS). Hãy đảm bảo Google Script đã được triển khai cho "Anyone" và trả về JSON hợp lệ.' 
          : 'Connection error (CORS). Ensure Google Script is deployed to "Anyone" and returns valid JSON.');
          
        // Add a hint about how to fix the script
        console.log("%cGoogle Apps Script CORS Fix:", "color: #ff0000; font-weight: bold;");
        console.log("Ensure your doGet(e) returns ContentService.createTextOutput(JSON.stringify({otp: '...'})).setMimeType(ContentService.MimeType.JSON)");
      } else {
        // If it's a specific error from the server (not a generic JS error), show it
        if (err.message && err.message !== 'Invalid response format' && !err.message.includes('JSON')) {
          setError(err.message);
        } else {
          setError(language === 'vi' ? 'Không thể lấy mã OTP. Vui lòng thử lại.' : 'Failed to get OTP. Please try again.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === systemOtp) {
      onVerified();
    } else {
      setError(language === 'vi' ? 'Mã OTP không chính xác.' : 'Incorrect OTP code.');
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto p-6 bg-brand-800/50 backdrop-blur-md border border-brand-700 rounded-2xl shadow-xl">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-brand-600/20 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-brand-600/50">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white">
          {language === 'vi' ? 'Xác thực OTP' : 'OTP Verification'}
        </h3>
        <p className="text-gray-400 text-sm mt-1">
          {step === 'REQUEST' 
            ? (language === 'vi' ? 'Nhấn nút bên dưới để nhận mã xác thực' : 'Click the button below to receive verification code')
            : (language === 'vi' ? 'Vui lòng nhập mã OTP đã được gửi' : 'Please enter the OTP code sent to you')}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm flex items-center gap-2 animate-fade-in">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {step === 'REQUEST' ? (
        <button
          onClick={fetchOtp}
          disabled={isLoading}
          className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Send className="w-5 h-5" />
              {language === 'vi' ? 'Lấy mã OTP' : 'Get OTP Code'}
            </>
          )}
        </button>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="relative group">
            <input
              type="text"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter OTP"
              className="w-full bg-white border border-gray-300 rounded-xl py-3 px-4 text-black text-center text-2xl tracking-widest font-bold placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-600 transition shadow-sm"
              maxLength={10}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            {language === 'vi' ? 'Xác nhận' : 'Verify'}
          </button>

          <button
            type="button"
            onClick={() => setStep('REQUEST')}
            className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-white transition py-2 text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            {language === 'vi' ? 'Yêu cầu mã mới' : 'Request new code'}
          </button>
        </form>
      )}
    </div>
  );
};
