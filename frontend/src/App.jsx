
import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      setUploadMessage("Please select a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      setUploadMessage("");

      const response = await axios.post(
        `${API_URL}/upload`,
        formData
      );

      setUploaded(true);

      setUploadMessage(
        `Uploaded successfully! ${response.data.total_chunks} chunks stored.`
      );
    } catch (error) {
      setUploadMessage(
        error.response?.data?.detail || "PDF upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    if (!uploaded) {
      alert("Please upload a PDF first.");
      return;
    }

    const currentQuestion = question;

    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        text: currentQuestion,
      },
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/ask`,
        {
          question: currentQuestion,
        }
      );

      setMessages((prev) => [
        ...prev,
        {
          type: "assistant",
          text: response.data.answer,
          sources: response.data.sources || [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          type: "assistant",
          text:
            error.response?.data?.detail ||
            "Something went wrong. Please try again.",
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">

      <header className="header">
        <div className="logo">RAG Assistant</div>
        <span className="status">● Backend API</span>
      </header>

      <main className="main-content">

        <section className="upload-section">
          <h2>Upload your document</h2>
          <p>
            Upload a PDF and ask questions based on its content.
          </p>

          <div className="upload-box">
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                setFile(e.target.files[0] || null);
                setUploaded(false);
                setUploadMessage("");
              }}
            />

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
            >
              {uploading ? "Uploading..." : "Upload PDF"}
            </button>
          </div>

          {file && (
            <p className="file-name">
              Selected: {file.name}
            </p>
          )}

          {uploadMessage && (
            <p className="upload-message">
              {uploadMessage}
            </p>
          )}
        </section>

        <section className="chat-section">
          <h2>Chat with your PDF</h2>

          <div className="chat-box">

            {messages.length === 0 && (
              <div className="welcome-message">
                <h3>Welcome to RAG Assistant!</h3>
                <p>
                  Upload a PDF and ask anything about your document.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`message ${message.type}`}
              >
                <strong>
                  {message.type === "user" ? "You" : "AI Assistant"}
                </strong>

                <p>{message.text}</p>

                {message.sources?.length > 0 && (
                  <details className="sources">
                    <summary>
                      View retrieved sources ({message.sources.length})
                    </summary>

                    {message.sources.map((source, i) => (
                      <div className="source-item" key={i}>
                        <strong>Page {source.page}</strong>
                        <p>{source.content}</p>
                      </div>
                    ))}
                  </details>
                )}
              </div>
            ))}

            {loading && (
              <div className="message assistant">
                <strong>AI Assistant</strong>
                <p>Thinking...</p>
              </div>
            )}

          </div>

          <form className="chat-input" onSubmit={handleAsk}>
            <input
              type="text"
              placeholder="Ask something about your PDF..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
            >
              Send
            </button>
          </form>
        </section>

      </main>
    </div>
  );
}

export default App;
