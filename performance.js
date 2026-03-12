// 600% Volumizer Pro - Performance Monitor
// Tracks memory usage, CPU load, and other metrics

/**
 * Performance monitoring utility
 * Helps prevent memory leaks and excessive CPU usage
 */
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      memoryUsage: 0,
      peakMemory: 0,
      cpuUsage: 0,
      frameDrops: 0,
      messagesSent: 0,
      messagesReceived: 0,
      startTime: performance.now(),
      uptime: 0
    };

    this.thresholds = {
      memoryWarning: 50, // MB
      memoryError: 100, // MB
      cpuWarning: 80, // %
    };

    this.isMonitoring = false;
  }

  /**
   * Start monitoring performance metrics
   */
  start() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;

    // Check memory every 5 seconds
    this.memoryInterval = setInterval(() => {
      this.updateMemory();
    }, 5000);

    // Monitor frame drops
    this.monitorFrameDrops();
  }

  /**
   * Stop monitoring
   */
  stop() {
    if (this.memoryInterval) clearInterval(this.memoryInterval);
    this.isMonitoring = false;
  }

  /**
   * Update memory usage metrics
   */
  updateMemory() {
    if (performance.memory) {
      // Convert bytes to MB
      const usageInMB = performance.memory.usedJSHeapSize / 1048576;
      this.metrics.memoryUsage = Math.round(usageInMB);

      if (usageInMB > this.metrics.peakMemory) {
        this.metrics.peakMemory = Math.round(usageInMB);
      }

      // Check thresholds
      if (usageInMB > this.thresholds.memoryError) {
        console.error(`Memory critical: ${usageInMB.toFixed(1)}MB`);
        this.onMemoryCritical();
      } else if (usageInMB > this.thresholds.memoryWarning) {
        console.warn(`Memory warning: ${usageInMB.toFixed(1)}MB`);
      }
    }
  }

  /**
   * Monitor frame drops in animation loop
   */
  monitorFrameDrops() {
    let lastFrameTime = performance.now();
    let frameCount = 0;

    const checkFrameRate = () => {
      if (!this.isMonitoring) return; // Stop if monitoring disabled

      const now = performance.now();
      const deltaTime = now - lastFrameTime;

      // If frame took longer than 33ms (30fps), it's a drop
      if (deltaTime > 50) {
        this.metrics.frameDrops++;
      }

      frameCount++;
      lastFrameTime = now;

      // Log frame stats every 300 frames
      if (frameCount % 300 === 0) {
        const fps = 1000 / (deltaTime || 16.67);
        if (fps < 30) {
          console.warn(`Low FPS detected: ${fps.toFixed(1)}`);
        }
      }

      this.frameMonitorId = requestAnimationFrame(checkFrameRate);
    };

    this.frameMonitorId = requestAnimationFrame(checkFrameRate);
  }

  /**
   * Handle critical memory situation
   */
  onMemoryCritical() {
    // Disable expensive features to reduce memory
    if (window.disableSpectrum) {
      window.disableSpectrum();
      console.warn('Spectrum analyzer disabled due to memory pressure');
    }
    if (window.disableLoudnessMeter) {
      window.disableLoudnessMeter();
      console.warn('Loudness meter disabled due to memory pressure');
    }

    // Force garbage collection attempt (not guaranteed)
    if (window.gc) {
      window.gc();
    }
  }

  /**
   * Track message counts for debugging
   */
  recordMessage(direction = 'sent') {
    if (direction === 'sent') {
      this.metrics.messagesSent++;
    } else {
      this.metrics.messagesReceived++;
    }
  }

  /**
   * Get current metrics snapshot
   */
  getMetrics() {
    this.metrics.uptime = Math.round((performance.now() - this.metrics.startTime) / 1000);
    return { ...this.metrics };
  }

  /**
   * Generate performance report
   */
  generateReport() {
    const metrics = this.getMetrics();
    return `
600% Volumizer Performance Report
================================
Memory Usage: ${metrics.memoryUsage}MB (Peak: ${metrics.peakMemory}MB)
Uptime: ${metrics.uptime}s
Messages Sent: ${metrics.messagesSent}
Messages Received: ${metrics.messagesReceived}
Frame Drops: ${metrics.frameDrops}
CPU Usage: ${metrics.cpuUsage}%

Status: ${this.getStatus()}
    `.trim();
  }

  /**
   * Get overall status
   */
  getStatus() {
    const metrics = this.metrics;
    if (metrics.memoryUsage > this.thresholds.memoryError) return 'CRITICAL';
    if (metrics.memoryUsage > this.thresholds.memoryWarning) return 'WARNING';
    if (metrics.frameDrops > 10) return 'DEGRADED';
    return 'HEALTHY';
  }

  /**
   * Cleanup: terminate worker and close resources
   */
  cleanup() {
    this.stop();
    if (this.frameMonitorId) cancelAnimationFrame(this.frameMonitorId);
    console.log(this.generateReport());
  }
}

// Global instance
const perfMonitor = new PerformanceMonitor();
// Auto-start monitoring when extension loads
try {
  perfMonitor.start();
} catch (e) {
  console.warn('Could not start performance monitor:', e);
}
