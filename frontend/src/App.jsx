import React, { useState } from 'react';
import './App.css';
import UploadSection from './components/UploadSection';
import Dashboard from './components/Dashboard';

function App() {
  const [images, setImages] = useState({
    normal: null,
    texture: null,
    uv: null
  });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleImageUpload = (type, file) => {
    setImages(prev => ({ ...prev, [type]: file }));
  };

  const handleAnalyze = async () => {
    if (!images.normal || !images.texture || !images.uv) {
      setError("Please upload all three required images.");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    const formData = new FormData();
    formData.append('normal_image', images.normal);
    formData.append('texture_image', images.texture);
    formData.append('uv_image', images.uv);

    try {
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.success) {
        setResults(data);
      } else {
        setError(data.error || "An error occurred during analysis.");
      }
    } catch (err) {
      setError("Failed to connect to the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const allUploaded = images.normal && images.texture && images.uv;

  return (
    <div className="app-wrapper">
      <div className="container">
        <header className="header animate-fade-in">
          <h1><span className="gradient-text">AimySkin</span> Analyzer</h1>
          <p>Discover your personalized skin profile with AI-driven computer vision. Upload your photos in normal, texture, and UV light for a comprehensive clinical analysis.</p>
        </header>

        {!results && (
          <main className="animate-fade-in" style={{animationDelay: '0.2s'}}>
            <UploadSection images={images} onUpload={handleImageUpload} />
            
            {error && (
              <div className="glass-panel" style={{color: 'var(--danger)', margin: '1rem auto', padding: '1rem', textAlign: 'center', maxWidth: '600px'}}>
                {error}
              </div>
            )}
            
            <button 
              className="analyze-btn" 
              onClick={handleAnalyze} 
              disabled={!allUploaded || loading}
            >
              {loading ? 'Analyzing Skin Profile...' : 'Reveal Skin Analytics'}
            </button>
          </main>
        )}

        {results && (
          <main className="animate-fade-in">
            <button className="control-btn" onClick={() => setResults(null)} style={{marginBottom: '1rem'}}>
              &larr; Start New Analysis
            </button>
            <Dashboard data={results.data} />
          </main>
        )}
      </div>
    </div>
  );
}

export default App;
