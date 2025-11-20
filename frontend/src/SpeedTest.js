import React, { useState, useEffect } from "react";
import axios from "axios";
import MetricCard from "./components/MetricCard";

const SERVER = "http://localhost:3001";

export default function SpeedTest() {
  const [ping, setPing] = useState("--");
  const [jitter, setJitter] = useState("--");
  const [download, setDownload] = useState("--");
  const [upload, setUpload] = useState("--");
  const [ip, setIp] = useState("--");
  const [isp, setIsp] = useState("--");
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch IP and ISP
  useEffect(() => {
    const fetchIP = async () => {
      try {
        console.log("resresresresresresres====resresresresresresres====resresresresresresres====resresresresresresres====")
        const res = await axios.get("https://api.techniknews.net/ipgeo/");
        console.log("resresresresresresres====",res);
        setIp(res.data.ip);
        setIsp(res.data.isp);
      } catch (err) {
        console.error("Failed to fetch IP info", err);
      }
    };
    fetchIP();
  }, []);

  // Ping + jitter
  const testPingJitter = async () => {
    let results = [];
    for (let i = 0; i < 10; i++) {
      const start = performance.now();
      await axios.get(`${SERVER}/ping`, { timeout: 3000 });
      const end = performance.now();
      results.push(end - start);
    }
    const avg = results.reduce((a, b) => a + b, 0) / results.length;
    const jit =
      results.map((x) => Math.abs(x - avg)).reduce((a, b) => a + b, 0) /
      results.length;

    setPing(avg.toFixed(1));
    setJitter(jit.toFixed(1));
  };

  // Download test
  const testDownload = async () => {
    const threads = 4;
    let totalBytes = 0;
    let completedThreads = 0;
    setDownloadProgress(0);

    const start = performance.now();

    await Promise.all(
      Array.from({ length: threads }).map(async () => {
        const res = await fetch(`${SERVER}/download?cache=${Math.random()}`);
        const reader = res.body.getReader();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          totalBytes += value.length;
        }

        completedThreads += 1;
        setDownloadProgress((completedThreads / threads) * 100); // safe progress
      })
    );

    const duration = (performance.now() - start) / 1000;
    const mbps = (totalBytes * 8) / (duration * 1e6);
    setDownload(mbps.toFixed(1));
    setDownloadProgress(100);
  };

  // Upload test
  const testUpload = async () => {
    const threads = 4;
    const chunkSize = 2 * 1024 * 1024; // 2MB chunks
    const chunks = Array.from({ length: threads }).map(
      () => new Uint8Array(chunkSize)
    );

    let completedThreads = 0;
    setUploadProgress(0);

    const start = performance.now();

    await Promise.all(
      chunks.map((chunk) =>
        axios.post(`${SERVER}/upload`, chunk, {
          headers: { "Content-Type": "application/octet-stream" },
        }).then(() => {
          completedThreads += 1;
          setUploadProgress((completedThreads / threads) * 100); // safe progress
        })
      )
    );

    const duration = (performance.now() - start) / 1000;
    const totalBytes = chunks.reduce((acc, c) => acc + c.length, 0);
    const mbps = (totalBytes * 8) / (duration * 1e6);
    setUpload(mbps.toFixed(1));
    setUploadProgress(100);
  };

  // Run all tests
  const runFullTest = async () => {
    setPing("--");
    setJitter("--");
    setDownload("--");
    setUpload("--");
    setDownloadProgress(0);
    setUploadProgress(0);

    await testPingJitter();
    await testDownload();
    await testUpload();
  };

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 10 }}>
      {/* <h1>Network Speed Test</h1> */}
      <button onClick={runFullTest} style={{ padding: "5px 10px", marginBottom: 10 }}>
        Run Speed Test
      </button>

      <div className="card-grid" style={{ display: "grid", gap: 10, marginBottom: 10 }}>
        <MetricCard title="Ping" value={ping} unit="ms" />
        <MetricCard title="Jitter" value={jitter} unit="ms" />
        <MetricCard title="Download" value={download} unit="Mbps" />
        <MetricCard title="Upload" value={upload} unit="Mbps" />
      </div>

      <div>
        <p>Download Progress:</p>
        <progress value={downloadProgress} max="100" style={{ width: "100%" }} />
        <p>Upload Progress:</p>
        <progress value={uploadProgress} max="100" style={{ width: "100%" }} />
      </div>

      <div style={{ marginTop: 5 }}>
        <h3>Network Info</h3>
        <div style={{ background: "#f0f0f0", padding: 5, borderRadius: 8,display: "flex",gap: "20px",justifyContent: "space-between" ,alignItems: "center"}}>
            <p><strong>IP:</strong> {ip}</p>
            <p><strong>ISP / Network:</strong> {isp}</p>
        </div>
      </div>
    </div>
  );
}
