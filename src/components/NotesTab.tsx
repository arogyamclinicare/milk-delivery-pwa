import { useState } from 'react';
import { Shop, DailyNote } from '../App';
import { formatDate } from '../utils/formatters';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
// import { Separator } from './ui/separator';
import { StickyNote, Plus, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface NotesTabProps {
  shop: Shop;
  dailyNotes: DailyNote[];
  onSaveNote: (note: string) => void;
}

export function NotesTab({ dailyNotes, onSaveNote }: NotesTabProps) {
  const [noteText, setNoteText] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Sort notes by timestamp (newest first)
  const sortedNotes = dailyNotes.sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const handleAddNote = () => {
    if (noteText.trim()) {
      onSaveNote(noteText.trim());
      setNoteText('');
      setIsAdding(false);
      toast.success('Note added successfully!');
    }
  };

  const formatNoteTime = (timestamp: string) => {
    const date = new Date(timestamp);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else {
      return formatDate(date.toISOString().split('T')[0]);
    }
  };

  const formatNoteDate = (timestamp: string) => {
    const date = new Date(timestamp);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const quickNotes = [
    "Customer requested early morning delivery",
    "Payment pending - will pay tomorrow",
    "Special order - extra quantity needed",
    "Customer not available - left with neighbor",
    "Reduce quantity next time",
    "Increase regular order"
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-auto">
        <div className="p-3 space-y-4">
          {/* Add Note Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Plus className="h-4 w-4 text-primary" />
                  <span>Add Note</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsAdding(!isAdding)}
                  className="h-8 px-2"
                >
                  {isAdding ? 'Cancel' : 'New'}
                </Button>
              </CardTitle>
            </CardHeader>
            
            {isAdding && (
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <Textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Enter your note..."
                    className="min-h-20 resize-none"
                    maxLength={500}
                  />
                  
                  {/* Quick Notes */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Quick Notes:</p>
                    <div className="grid grid-cols-1 gap-1">
                      {quickNotes.map((note, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          onClick={() => setNoteText(note)}
                          className="h-8 text-xs justify-start"
                        >
                          {note}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      onClick={handleAddNote}
                      disabled={!noteText.trim()}
                      className="flex-1"
                      size="sm"
                    >
                      Add Note
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setNoteText('');
                        setIsAdding(false);
                      }}
                      className="flex-1"
                      size="sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Notes List */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center space-x-2">
                <StickyNote className="h-4 w-4 text-muted-foreground" />
                <span>Notes History</span>
                <Badge variant="outline" className="text-xs ml-auto">
                  {sortedNotes.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="pt-0">
              {sortedNotes.length > 0 ? (
                <div className="space-y-3">
                  {sortedNotes.map((note) => (
                    <div 
                      key={note.id}
                      className="p-3 rounded-lg bg-muted/30 border border-border/50"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {new Date(note.created_at).toLocaleDateString('en-IN', {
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
                          Note #{sortedNotes.indexOf(note) + 1}
                        </Badge>
                      </div>
                      
                      <p className="text-sm leading-relaxed">{note.note}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <StickyNote className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No notes yet</p>
                  <p className="text-xs">Add notes to track important information</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Safe area bottom padding */}
        <div className="safe-area-bottom" />
      </div>
    </div>
  );
}