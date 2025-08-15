import React, { useState, useEffect } from 'react';

const CoachingFeedback = ({ rowData, targetPower, targetStrokeRate, state }) => {
  const [feedback, setFeedback] = useState(null);
  // const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!rowData || state !== 'WORK') {
      setFeedback(null);
      return;
    }

    const watts = rowData.additionalStrokeData?.strokePowerWatt || 0;
    const strokeRate = rowData.additionalStatus1?.strokeRateSPM || 0;
    const pace = rowData.additionalStatus1?.currentPaceSecPer500m || 0;

    const messages = [];

    if (targetPower) {
      const powerDiff = watts - targetPower;
      // const powerPercent = Math.abs(powerDiff / targetPower) * 100;

      if (Math.abs(powerDiff) <= 5) {
        messages.push({ text: "Perfect power output! Keep it steady 💪", type: 'success' });
      } else if (powerDiff > 20) {
        messages.push({ text: `Ease up! You're ${Math.round(powerDiff)}W over target`, type: 'warning' });
      } else if (powerDiff < -20) {
        messages.push({ text: `Push harder! You're ${Math.round(Math.abs(powerDiff))}W under target`, type: 'warning' });
      } else if (powerDiff > 5) {
        messages.push({ text: `Slightly high - back off ${Math.round(powerDiff)}W`, type: 'info' });
      } else if (powerDiff < -5) {
        messages.push({ text: `Push ${Math.round(Math.abs(powerDiff))}W more`, type: 'info' });
      }
    }

    if (targetStrokeRate) {
      const rateDiff = strokeRate - targetStrokeRate;

      if (Math.abs(rateDiff) <= 1) {
        messages.push({ text: "Perfect stroke rate! 🚣", type: 'success' });
      } else if (rateDiff > 3) {
        messages.push({ text: `Slow down your stroke rate by ${Math.round(rateDiff)} spm`, type: 'warning' });
      } else if (rateDiff < -3) {
        messages.push({ text: `Increase stroke rate by ${Math.round(Math.abs(rateDiff))} spm`, type: 'warning' });
      }
    }

    if (pace > 0) {
      const mins = Math.floor(pace / 60);
      const secs = Math.floor(pace % 60);
      const paceStr = `${mins}:${secs.toString().padStart(2, '0')}`;
      
      if (pace < 110) {
        messages.push({ text: `Elite pace: ${paceStr}/500m! 🔥`, type: 'success' });
      } else if (pace < 120) {
        messages.push({ text: `Strong pace: ${paceStr}/500m`, type: 'info' });
      } else if (pace > 150) {
        messages.push({ text: `Pick up the pace: ${paceStr}/500m`, type: 'info' });
      }
    }

    const technique = analyzeTechnique(rowData);
    if (technique) {
      messages.push(technique);
    }

    if (messages.length > 0) {
      const mainMessage = messages.find(m => m.type === 'warning') || 
                         messages.find(m => m.type === 'success') || 
                         messages[0];
      
      setFeedback({
        message: mainMessage.text,
        type: mainMessage.type,
        allMessages: messages
      });

      // setHistory(prev => [...prev.slice(-4), mainMessage]);
    }
  }, [rowData, targetPower, targetStrokeRate, state]);

  const analyzeTechnique = (data) => {
    if (!data.additionalStrokeData) return null;

    const driveTime = data.additionalStrokeData?.driveTimeMs || 0;
    const strokeDuration = data.additionalStrokeData?.strokeDurationMs || 0;
    
    if (driveTime > 0 && strokeDuration > 0) {
      const ratio = driveTime / (strokeDuration - driveTime);
      
      if (ratio > 0.6) {
        return { text: "Drive too long - snap those legs! ⚡", type: 'info' };
      } else if (ratio < 0.4) {
        return { text: "Accelerate through the drive 🚀", type: 'info' };
      }
    }

    const dragFactor = data.additionalStatus1?.dragFactor || 0;
    if (dragFactor > 0) {
      if (dragFactor < 90) {
        return { text: `Low drag (${dragFactor}) - consider increasing damper`, type: 'info' };
      } else if (dragFactor > 140) {
        return { text: `High drag (${dragFactor}) - consider lowering damper`, type: 'info' };
      }
    }

    return null;
  };

  if (!feedback || state !== 'WORK') return null;

  const getBackgroundColor = () => {
    switch (feedback.type) {
      case 'success': return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      case 'warning': return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
      case 'error': return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      default: return 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';
    }
  };

  return (
    <div style={styles.container}>
      <div style={{ ...styles.mainFeedback, background: getBackgroundColor() }}>
        <div style={styles.feedbackIcon}>
          {feedback.type === 'success' ? '✅' : 
           feedback.type === 'warning' ? '⚠️' : 
           feedback.type === 'error' ? '❌' : 'ℹ️'}
        </div>
        <div style={styles.feedbackText}>
          {feedback.message}
        </div>
      </div>

      {feedback.allMessages && feedback.allMessages.length > 1 && (
        <div style={styles.additionalFeedback}>
          {feedback.allMessages.slice(1, 3).map((msg, index) => (
            <div key={index} style={styles.secondaryMessage}>
              <span style={styles.secondaryIcon}>
                {msg.type === 'success' ? '✓' : '•'}
              </span>
              <span style={styles.secondaryText}>{msg.text}</span>
            </div>
          ))}
        </div>
      )}

      <div style={styles.motivationalQuote}>
        {getMotivationalQuote(state, feedback.type)}
      </div>
    </div>
  );
};

const getMotivationalQuote = (state, feedbackType) => {
  const quotes = {
    success: [
      "You're crushing it! 💪",
      "That's the power we're looking for!",
      "Textbook technique right there!",
      "You're in the zone!"
    ],
    warning: [
      "Adjust and conquer!",
      "Small tweaks, big gains!",
      "You've got this - dial it in!",
      "Focus on form!"
    ],
    info: [
      "Every stroke counts!",
      "Consistency is key!",
      "Stay strong!",
      "Keep pushing!"
    ]
  };

  const quoteList = quotes[feedbackType] || quotes.info;
  return quoteList[Math.floor(Math.random() * quoteList.length)];
};

const styles = {
  container: {
    marginBottom: '20px',
    animation: 'slideIn 0.3s ease-out'
  },
  mainFeedback: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px 20px',
    borderRadius: '12px',
    color: 'white',
    fontWeight: '600',
    fontSize: '16px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
    marginBottom: '12px'
  },
  feedbackIcon: {
    fontSize: '24px'
  },
  feedbackText: {
    flex: 1,
    letterSpacing: '0.3px'
  },
  additionalFeedback: {
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '8px',
    padding: '12px',
    marginBottom: '12px'
  },
  secondaryMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '4px 0',
    color: '#e5e7eb',
    fontSize: '14px'
  },
  secondaryIcon: {
    color: '#9ca3af'
  },
  secondaryText: {
    flex: 1
  },
  motivationalQuote: {
    textAlign: 'center',
    fontSize: '13px',
    color: '#9ca3af',
    fontStyle: 'italic',
    letterSpacing: '0.5px'
  }
};

export default CoachingFeedback;