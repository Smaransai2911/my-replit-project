import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (phone: string, email: string) => void;
}

export function ContactModal({ isOpen, onClose, onSave }: ContactModalProps) {
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");

  const validatePhone = (value: string) => {
    const phoneRegex = /^\d{10}$/;
    const digits = value.replace(/\D/g, '');
    if (digits && !phoneRegex.test(digits)) {
      setPhoneError("Please enter a valid 10-digit phone number");
      return false;
    }
    setPhoneError("");
    return true;
  };

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !emailRegex.test(value)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    setEmailError("");
    return true;
  };

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    if (value) validatePhone(value);
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (value) validateEmail(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const isPhoneValid = validatePhone(phone);
    const isEmailValid = validateEmail(email);
    
    if ((phone || email) && isPhoneValid && isEmailValid) {
      onSave(phone.replace(/\D/g, ''), email);
      setPhone("");
      setEmail("");
      onClose();
    }
  };

  const handleCancel = () => {
    setPhone("");
    setEmail("");
    setPhoneError("");
    setEmailError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-800">Contact Information</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="phone" className="text-sm font-medium text-slate-700">
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="(555) 123-4567"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={cn("mt-1", phoneError && "border-red-300")}
            />
            {phoneError && (
              <p className="text-red-600 text-sm mt-1 flex items-center">
                <span className="mr-1">⚠️</span>
                {phoneError}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="student@university.edu"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              className={cn("mt-1", emailError && "border-red-300")}
            />
            {emailError && (
              <p className="text-red-600 text-sm mt-1 flex items-center">
                <span className="mr-1">⚠️</span>
                {emailError}
              </p>
            )}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              disabled={!phone && !email}
            >
              Save Contact
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
