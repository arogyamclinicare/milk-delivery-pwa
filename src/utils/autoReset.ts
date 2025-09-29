// Auto-reset functionality for midnight collection reset
export class AutoReset {
  private static intervalId: NodeJS.Timeout | null = null;
  private static isRunning = false;

  static start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    
    // Check every minute for midnight
    this.intervalId = setInterval(() => {
      const now = new Date();
      const indianTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
      
      // Check if it's midnight (00:00) in Indian time
      if (indianTime.getHours() === 0 && indianTime.getMinutes() === 0) {
        this.performMidnightReset();
      }
    }, 60000); // Check every minute
  }

  static stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
  }

  private static performMidnightReset() {
    console.log('🔄 Performing midnight auto-reset...');
    
    // This would typically trigger a callback to the main app
    // to move unvisited shops to pending and reset collection sections
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('midnight-reset'));
    }
  }

  static isActive(): boolean {
    return this.isRunning;
  }
}
