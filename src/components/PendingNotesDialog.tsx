import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Clock, FileText, Calendar } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { formatDate } from '../utils/formatters';

interface PendingNote {
  id: string;
  shop_id: string;
  delivery_id: string;
  amount: number;
  note: string;
  created_at: string;
}

interface PendingNotesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  shopId: string;
  shopName: string;
  onSaveNote: (amount: number, note: string) => void;
  pendingNotes: PendingNote[];
}

export function PendingNotesDialog({
  isOpen,
  onClose,
  shopId,
  shopName,
  onSaveNote,
  pendingNotes
}: PendingNotesDialogProps) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!amount || !note.trim()) return;
    
    setIsSaving(true);
    try {
      await onSaveNote(parseFloat(amount), note.trim());
      setAmount('');
      setNote('');
    } finally {
      setIsSaving(false);
    }
  };

  const quickNotes = [
    "Customer requested to pay later",
    "Payment pending - will pay tomorrow",
    "Customer not available today",
    "Payment issue - will resolve later",
    "Partial payment made",
    "Customer requested credit"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-warning" />
            <span>Pending Notes - {shopName}</span>
          </DialogTitle>
          <DialogDescription>
            Add pending payment notes with amount and reason
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col space-y-4 min-h-0">
          {/* Add New Note */}
          <Card className="flex-shrink-0">
            <CardContent className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={handleSave}
                    disabled={!amount || !note.trim() || isSaving}
                    className="w-full"
                    size="sm"
                  >
                    {isSaving ? 'Saving...' : 'Add Note'}
                  </Button>
                </div>
              </div>
              
              <div>
                <Label htmlFor="note">Reason for Pending</Label>
                <Textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Enter reason for pending payment..."
                  className="min-h-20 resize-none"
                  maxLength={500}
                />
              </div>

              {/* Quick Notes */}
              <div>
                <Label className="text-sm text-muted-foreground mb-2">Quick Notes:</Label>
                <div className="grid grid-cols-2 gap-2">
                  {quickNotes.map((quickNote, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => setNote(quickNote)}
                      className="h-8 text-xs justify-start"
                    >
                      {quickNote}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Existing Notes */}
          <Card className="flex-1 min-h-0">
            <CardContent className="p-4 h-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span>Pending Notes History</span>
                </h3>
                <Badge variant="outline" className="text-xs">
                  {pendingNotes.length}
                </Badge>
              </div>
              
              <div className="flex-1 min-h-0 overflow-y-auto space-y-3">
                {pendingNotes.length > 0 ? (
                  pendingNotes.map((pendingNote) => (
                    <div
                      key={pendingNote.id}
                      className="p-3 rounded-lg bg-muted/30 border border-border/50"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {new Date(pendingNote.created_at).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true
                            })}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {formatCurrency(pendingNote.amount)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm leading-relaxed">{pendingNote.note}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No pending notes yet</p>
                    <p className="text-xs">Add notes to track pending payments</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex-shrink-0 flex justify-end space-x-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose} size="sm">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
