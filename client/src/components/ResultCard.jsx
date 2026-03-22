// Props: result: { summary: string, keyPoints: [string, string, string], sentiment: "positive"|"neutral"|"negative" }

const sentimentStyles = {
  positive: {
    backgroundColor: "#d1fae5",
    color: "#065f46",
    border: "1px solid #6ee7b7",
  },
  neutral: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
    border: "1px solid #93c5fd",
  },
  negative: {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    border: "1px solid #fca5a5",
  },
};

const styles = {
  card: {
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "20px",
    backgroundColor: "#ffffff",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    maxWidth: "700px",
    margin: "0 auto",
  },
  section: {
    marginBottom: "16px",
  },
  heading: {
    fontSize: "14px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#6b7280",
    marginBottom: "8px",
  },
  summaryText: {
    fontSize: "16px",
    color: "#111827",
    lineHeight: "1.6",
  },
  keyPointsList: {
    paddingLeft: "20px",
    margin: "0",
    color: "#374151",
    lineHeight: "1.8",
  },
  sentimentBadge: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "9999px",
    fontSize: "13px",
    fontWeight: "600",
    textTransform: "capitalize",
  },
};

export default function ResultCard({ result }) {
  const { summary, keyPoints, sentiment } = result;
  const badgeStyle = {
    ...styles.sentimentBadge,
    ...(sentimentStyles[sentiment] || sentimentStyles.neutral),
  };

  return (
    <div style={styles.card}>
      <div style={styles.section}>
        <div style={styles.heading}>Summary</div>
        <p style={styles.summaryText}>{summary}</p>
      </div>

      <div style={styles.section}>
        <div style={styles.heading}>Key Points</div>
        <ol style={styles.keyPointsList}>
          {keyPoints.map((point, i) => (
            <li key={i}>{point}</li>
          ))}
        </ol>
      </div>

      <div style={styles.section}>
        <div style={styles.heading}>Sentiment</div>
        <span style={badgeStyle}>{sentiment}</span>
      </div>
    </div>
  );
}
