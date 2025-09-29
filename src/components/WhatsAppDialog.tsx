import { useState } from 'react';
import { MessageCircle, X, Copy, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { WhatsAppMessage } from '../utils/whatsapp';
import { openWhatsApp } from '../utils/whatsapp';
import { toast } from 'sonner';

interface WhatsAppDialogProps {
  isOpen: boolean;
  onClose: () => void;
  whatsappData: WhatsAppMessage;
  shopName: string;
}

export function WhatsAppDialog({ isOpen, onClose, whatsappData, shopName }: WhatsAppDialogProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappData.message);
      setCopied(true);
      toast.success('Message copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy message');
    }
  };

  const handleOpenWhatsApp = () => {
    openWhatsApp(whatsappData.phone, whatsappData.message);
    onClose();
  };

  if (!whatsappData.isValid) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-green-600" />
              WhatsApp Not Available
            </DialogTitle>
            <DialogDescription>
              Unable to send WhatsApp message due to missing or invalid phone number
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 flex flex-col space-y-4 min-h-0">
            <div className="text-center py-4 flex-1 flex flex-col justify-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No WhatsApp Available
              </h3>
              <p className="text-sm text-gray-600">
                {!whatsappData.phone 
                  ? `No phone number found for ${shopName}`
                  : 'Invalid phone number format'
                }
              </p>
            </div>
            <div className="flex justify-center flex-shrink-0">
              <Button onClick={onClose} variant="outline" size="sm" className="h-8 text-xs">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-green-600" />
              Send WhatsApp Message
            </DialogTitle>
            <DialogDescription>
              Send delivery details to {shopName} via WhatsApp
            </DialogDescription>
          </DialogHeader>
        <div className="flex-1 flex flex-col space-y-4 min-h-0">
          <div className="text-center py-2 flex-shrink-0">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Send to {shopName}
            </h3>
            <p className="text-sm text-gray-600">
              Phone: {whatsappData.phone}
            </p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 flex-1 min-h-0 overflow-y-auto">
            <h4 className="font-medium text-gray-900 mb-2">Message Preview:</h4>
            <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans break-words">
              {whatsappData.message}
            </pre>
          </div>
          
          <div className="flex gap-2 flex-shrink-0">
            <Button 
              onClick={handleCopyMessage}
              variant="outline" 
              size="sm"
              className="flex-1 h-8 text-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 mr-1" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </>
              )}
            </Button>
            <Button 
              onClick={handleOpenWhatsApp}
              size="sm"
              className="flex-1 h-8 text-xs bg-green-600 hover:bg-green-700"
            >
              <MessageCircle className="h-3 w-3 mr-1" />
              WhatsApp
            </Button>
          </div>
          
          <div className="flex justify-center flex-shrink-0">
            <Button onClick={onClose} variant="outline" size="sm" className="h-8 text-xs">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
