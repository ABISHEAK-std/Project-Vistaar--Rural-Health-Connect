import { Phone, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';

interface CallModalProps {
  open: boolean;
  onClose: () => void;
  patientName: string;
  patientPhone: string;
  onConfirm: () => void;
}

export function CallModal({ open, onClose, patientName, patientPhone, onConfirm }: CallModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <Phone className="w-5 h-5" />
            Calling Patient
          </DialogTitle>
          <DialogDescription>
            You are about to call {patientName}
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          <div className="bg-green-50 rounded-lg p-6 border border-green-200 text-center">
            <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Phone className="w-8 h-8 text-white" />
            </div>
            <p className="text-2xl font-semibold text-gray-900 mb-2">{patientName}</p>
            <p className="text-xl text-green-700 font-mono">{patientPhone}</p>
          </div>

          <div className="mt-4 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-xs text-blue-800 font-medium mb-2">📋 Call Checklist:</p>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>✓ Verify patient identity</li>
              <li>✓ Assess current symptoms</li>
              <li>✓ Provide medical guidance</li>
              <li>✓ Document call outcome</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={onConfirm} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
            <Phone className="w-4 h-4 mr-2" />
            Initiate Call
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
