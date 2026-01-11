import { MessageCircle, Send, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { useState } from 'react';

interface WhatsAppModalProps {
  open: boolean;
  onClose: () => void;
  patientName: string;
  patientPhone: string;
  diagnosis: string;
  riskLevel: string;
  onSend: (message: string) => Promise<void>;
  loading?: boolean;
}

export function WhatsAppModal({ 
  open, 
  onClose, 
  patientName, 
  patientPhone, 
  diagnosis, 
  riskLevel,
  onSend,
  loading = false
}: WhatsAppModalProps) {
  const [message, setMessage] = useState('');

  // Generate default message template
  const generateMessage = () => {
    const riskEmoji = riskLevel === 'High' ? '🔴' : riskLevel === 'Medium' ? '🟠' : '🟡';
    
    return `${riskEmoji} *URGENT HEALTH ALERT*

Dear ${patientName},

*Diagnosis:* ${diagnosis}
*Risk Level:* ${riskLevel.toUpperCase()}
*Date:* ${new Date().toLocaleDateString('en-IN', { 
  day: 'numeric', 
  month: 'long', 
  year: 'numeric' 
})}

⚠️ *IMMEDIATE ACTIONS REQUIRED:*

1. Monitor your symptoms closely
2. Take prescribed medications on time
3. Maintain proper hydration (drink plenty of water)
4. Get adequate rest
5. Avoid strenuous activities

🚨 *WHEN TO SEEK EMERGENCY CARE:*
• Difficulty breathing or shortness of breath
• Persistent chest pain or pressure
• Severe weakness or dizziness
• High fever (above 102°F/39°C)
• Symptoms worsen rapidly

📞 *EMERGENCY CONTACTS:*
• Health Worker: ${patientPhone}
• Ambulance: 108
• Hospital Helpline: 102

💊 *PRECAUTIONS:*
• Maintain hygiene (wash hands frequently)
• Isolate if you have fever/cough
• Wear mask if going outside
• Keep family members informed

📱 *Follow-up:* We will contact you within 24 hours to check on your condition.

_This is an automated health advisory from Rural Health Connect AI Telemedicine System. For immediate assistance, please call the numbers above._

Stay Safe & Take Care 🙏`;
  };

  const handleOpen = (isOpen: boolean) => {
    if (isOpen && !message) {
      // Generate message when modal opens
      setMessage(generateMessage());
    }
    if (!isOpen) {
      onClose();
    }
  };

  const handleSend = async () => {
    if (message.trim()) {
      await onSend(message);
      setMessage('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <MessageCircle className="w-5 h-5" />
            Send Urgent WhatsApp Message
          </DialogTitle>
          <DialogDescription>
            Compose and send urgent health advisory to {patientName}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {/* Patient Info Card */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-500 block mb-1">Patient</span>
                <p className="font-semibold text-gray-900">{patientName}</p>
              </div>
              <div>
                <span className="text-gray-500 block mb-1">Phone</span>
                <p className="font-semibold text-gray-900">{patientPhone}</p>
              </div>
              <div>
                <span className="text-gray-500 block mb-1">Risk Level</span>
                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                  riskLevel === 'High' ? 'bg-red-100 text-red-700' :
                  riskLevel === 'Medium' ? 'bg-orange-100 text-orange-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {riskLevel}
                </span>
              </div>
            </div>
          </div>

          {/* Message Editor */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Message Content
            </label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your message..."
              rows={18}
              className="font-mono text-xs leading-relaxed"
            />
            <p className="text-xs text-gray-500 mt-2">
              {message.length} characters • Edit the message as needed before sending
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMessage(generateMessage())}
              className="text-xs"
            >
              Reset to Template
            </Button>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose} className="flex-1" disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSend} 
            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            disabled={!message.trim() || loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send WhatsApp Message
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
