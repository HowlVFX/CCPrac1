
import { useState, useEffect } from "react";

// Replace with your laptop's IPv4 address
const SERVER = "http://10.156.247.15:3000";

function App() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState([]);

  // Fetch files stored on laptop
  const fetchFiles = async () => {
    try {
      const response = await fetch(`${SERVER}/files`);
      const data = await response.json();
      setFiles(data);
    } catch (error) {
      console.error(error);
      setMessage("Unable to fetch files!");
    }
  };

  // Upload file
  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${SERVER}/upload`, {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      setMessage(result.message);

      if (response.ok) {
        setFile(null);
        document.getElementById("fileInput").value = "";
        fetchFiles();
      }

    } catch (error) {
      console.error(error);
      setMessage("Upload failed!");
    }
  };

  // Load files when application opens
  useEffect(() => {
    fetchFiles();
  }, []);

  return (
    <div style={{
      padding: "30px",
      fontFamily: "Arial",
      maxWidth: "600px",
      margin: "auto"
    }}>

      <h1>My Private Cloud</h1>

      {/* Upload Section */}
      <h2>Upload Files</h2>

      <input
        id="fileInput"
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      {file && (
        <p>Selected file: {file.name}</p>
      )}

      <button
        onClick={handleUpload}
        disabled={!file}
      >
        Upload File
      </button>

      <p>{message}</p>

      <hr />

      {/* Download Section */}
      <h2>My Stored Files</h2>

      <button onClick={fetchFiles}>
        Refresh Files
      </button>

      {files.length === 0 ? (
        <p>No files uploaded yet.</p>
      ) : (
        files.map((filename) => (
          <div
            key={filename}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px",
              marginTop: "10px",
              border: "1px solid #ccc",
              borderRadius: "8px"
            }}
          >
            <span style={{ wordBreak: "break-all" }}>
              {filename}
            </span>

            <a
              href={`${SERVER}/files/${encodeURIComponent(filename)}`}
              style={{ marginLeft: "12px" }}
            >
              Download
            </a>
          </div>
        ))
      )}

    </div>
  );
}

export default App;
