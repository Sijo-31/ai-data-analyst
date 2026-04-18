import React, { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line,
  PieChart, Pie, Cell
} from "recharts";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [chartData, setChartData] = useState([]);
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#845EC2"];

  //Upload CSV
  const uploadFile = async () => {
    if (!file) return alert("Select CSV file");
    const formData = new FormData();
    formData.append("file", file);
    try {
      await fetch("http://127.0.0.1:8000/upload", {
        method: "POST",
        body: formData,
      });
      setStatus("✅ File uploaded successfully");
    } catch {
      setStatus("❌ Upload failed");
    }
  };

  //Send Message
  const sendMessage = async () => {
    if (!input) return;
    const newMessages = [...messages, { sender: "user", text: input }];
    setMessages(newMessages);
    try {
      const response = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: input }),
      });
      const data = await response.json();
      // Convert result → chart
      if (data.result && typeof data.result === "object") {
        const formatted = Object.keys(data.result).map((key) => ({
          name: key,
          value: data.result[key],
        }));
        setChartData(formatted);
      }
      setMessages([
        ...newMessages,
        { sender: "bot", text: data.insight || "No response" },
      ]);
    } catch {
      setMessages([
        ...newMessages,
        { sender: "bot", text: "Server error" },
      ]);
    }
    setInput("");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🤖 AI Data Analyst Dashboard</h1>

      {/* Upload Card */}
      <div style={styles.card}>
        <h3> Upload CSV</h3>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button onClick={uploadFile} style={styles.button}>Upload</button>
        <p style={{ color: "green" }}>{status}</p>
      </div>

      {/* Chat Card */}
      <div style={styles.card}>
        <h3>💬 Chat</h3>

        <div style={styles.chatBox}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.message,
                alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                backgroundColor: msg.sender === "user" ? "#007bff" : "#eee",
                color: msg.sender === "user" ? "white" : "black",
              }}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", marginTop: "10px" }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something..."
            style={styles.input}
          />
          <button onClick={sendMessage} style={styles.button}>
            Send
          </button>
        </div>
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div style={styles.card}>
          <h3>📊 Data Visualization</h3>

          <div style={styles.chartRow}>
            {/* Bar Chart */}
            <BarChart width={300} height={250} data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>

            {/* Line Chart */}
            <LineChart width={300} height={250} data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#82ca9d" />
            </LineChart>

            {/* Pie Chart */}
            <PieChart width={300} height={250}>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                outerRadius={80}
              >
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </div>
        </div>
      )}
    </div>
  );
}

/*Styles*/
const styles = {
  container: {
    width: "90%",
    margin: "20px auto",
    fontFamily: "Arial",
  },
  title: {
    textAlign: "center",
    marginBottom: "20px",
  },
  card: {
    background: "#fff",
    padding: "20px",
    marginBottom: "20px",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  chatBox: {
    height: "200px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  },
  message: {
    padding: "8px 12px",
    borderRadius: "10px",
    maxWidth: "70%",
  },
  input: {
    flex: 1,
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "10px 15px",
    marginLeft: "10px",
    border: "none",
    borderRadius: "5px",
    background: "#007bff",
    color: "white",
    cursor: "pointer",
  },
  chartRow: {
    display: "flex",
    justifyContent: "space-around",
    flexWrap: "wrap",
  },
};

export default App;