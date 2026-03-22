import { useState } from "react";
import ResultCard from "./components/ResultCard";

const MAX_CHARS = 50000;

const styles = {
  page: {
    maxWidth: "700px",
    margin: "40px auto",
    padding: "0 20px",
    fontFamily: "system-ui, sans-serif",
    color: "#111827",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    marginBottom: "24px",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    fontSize: "15px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    resize: "vertical",
    boxSizing: "border-box",
    lineHeight: "1.5",
  },
  fileSection: {
    margin: "16px 0",
    fontSize: "14px",
    color: "#374151",
  },
  fileLabel: {
    display: "block",
    marginBottom: "6px",
    fontWeight: "500",
  },
  button: {
    marginTop: "16px",
    padding: "10px 24px",
    fontSize: "15px",
    fontWeight: "600",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  buttonDisabled: {
    backgroundColor: "#93c5fd",
    cursor: "not-allowed",
  },
  error: {
    marginTop: "16px",
    color: "#dc2626",
    fontSize: "14px",
  },
  resultWrapper: {
    marginTop: "32px",
  },
};

export default function App() {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (event) => {
      const contents = event.target.result;
      if (contents.length > MAX_CHARS) {
        setError("File exceeds 50,000 character limit.");
        setInputText("");
      } else {
        setInputText(contents);
        setError(null);
      }
    };

    reader.onerror = () => {
      setError("Failed to read file.");
    };

    reader.readAsText(file);
  }

  async function handleSubmit() {
    if (!inputText.trim()) {
      setError("Please enter some text to summarize.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputText }),
      });

      if (response.ok) {
        const data = await response.json();
        setResult(data);
      } else {
        const data = await response.json();
        setError(data.error || "An error occurred.");
      }
    } catch {
      setError("Network error — please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  const buttonStyle = {
    ...styles.button,
    ...(loading ? styles.buttonDisabled : {}),
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>AppZoho Text Summarizer</h1>

      <textarea
        rows={10}
        placeholder="Paste your text here..."
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        style={styles.textarea}
      />

      <div style={styles.fileSection}>
        <label style={styles.fileLabel}>Or upload a .txt file:</label>
        <input
          type="file"
          accept=".txt,text/plain"
          onChange={handleFileChange}
        />
      </div>

      <button onClick={handleSubmit} disabled={loading} style={buttonStyle}>
        {loading ? "Analyzing..." : "Summarize"}
      </button>

      {error && <div style={styles.error}>{error}</div>}

      {result && (
        <div style={styles.resultWrapper}>
          <ResultCard result={result} />
        </div>
      )}
    </div>
  );
}
