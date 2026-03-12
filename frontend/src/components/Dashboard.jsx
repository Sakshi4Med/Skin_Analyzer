import React, { useState } from 'react';

const Dashboard = ({ data }) => {
  if (!data) return null;
  const { base64_images, overall_score, conditions } = data;
  
  const views = [
    { id: 'normal', label: 'Normal Light' },
    { id: 'texture', label: 'Texture Light' },
    { id: 'uv', label: 'UV Light' },
  ];

  const [activeView, setActiveView] = useState('normal');
  const [activeCondition, setActiveCondition] = useState(conditions && conditions.length > 0 ? conditions[0].name : null);

  // Map conditions to their appropriate base image
  const conditionToBaseViewMap = {
    'Wrinkle': 'normal',
    'Acne': 'normal',
    'Pores': 'normal',
    'Dark Circles': 'normal',
    'Sensitive': 'normal',
    'Oily': 'texture',
    'Pigmentation': 'uv',
    'Blackheads': 'uv'
  };

  const getActiveImage = () => {
    return base64_images?.[activeView] 
      ? `data:image/jpeg;base64,${base64_images[activeView]}` 
      : null;
  };

  const currentConditionData = conditions?.find(c => c.name === activeCondition);

  const handleConditionSelect = (name) => {
    setActiveCondition(name);
    const relevantView = conditionToBaseViewMap[name];
    if (relevantView) {
      setActiveView(relevantView);
    }
  };

  return (
    <div className="dashboard">
      <div className="viewer-section">
        <div className="image-viewer glass-panel" style={{position: 'relative', overflow: 'hidden'}}>
          {getActiveImage() ? (
            <img src={getActiveImage()} alt={`${activeView} view`} style={{display: 'block', width: '100%'}} />
          ) : (
            <div style={{display:'flex', height:'100%', alignItems:'center', justifyContent:'center', color:'var(--text-muted)'}}>
              Image preview unavailable
            </div>
          )}
        </div>
        
        <div className="viewer-controls glass-panel" style={{padding: '1rem', marginTop: '1rem'}}>
          <div style={{fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem'}}>Base Images</div>
          <div className="viewer-controls" style={{display: 'flex', gap: '0.5rem'}}>
            {views.map(view => (
              <button 
                key={view.id}
                className={`control-btn ${activeView === view.id ? 'active' : ''}`}
                onClick={() => setActiveView(view.id)}
                style={{flex: 1}}
              >
                {view.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="results-sidebar" style={{display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '100%', overflowY: 'auto'}}>
        <div className="score-card glass-panel" style={{textAlign: 'center', padding: '2rem'}}>
          <h2 style={{margin: '0 0 0.5rem 0', color: 'var(--text-muted)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '2px'}}>Overall Skin Health</h2>
          <div style={{fontSize: '4rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
            {overall_score || 0}
          </div>
          <p style={{margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)'}}>*Higher scores indicate healthier skin</p>
        </div>

        {conditions && conditions.length > 0 && (
          <div className="glass-panel" style={{padding: '1rem'}}>
            <h3 style={{margin: '0 0 1rem 0', fontSize: '1.2rem', color: 'var(--text)'}}>Analyzed Conditions</h3>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem'}}>
              {conditions.map(c => (
                <button
                  key={c.name}
                  onClick={() => handleConditionSelect(c.name)}
                  className={`condition-chip ${activeCondition === c.name ? 'active' : ''}`}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid ' + (activeCondition === c.name ? 'var(--primary)' : 'rgba(255,255,255,0.1)'),
                    background: activeCondition === c.name ? 'rgba(79, 70, 229, 0.2)' : 'rgba(255,255,255,0.03)',
                    color: activeCondition === c.name ? 'white' : 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    flex: '1 1 calc(50% - 0.5rem)',
                    textAlign: 'left'
                  }}
                >
                  <div style={{fontWeight: 600, display: 'flex', justifyContent: 'space-between'}}>
                    <span>{c.name}</span>
                    <span style={{color: c.score > 70 ? '#10b981' : c.score > 40 ? '#f59e0b' : '#ef4444'}}>{c.score}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentConditionData && (
          <div className="recommendations glass-panel" style={{padding: '1.5rem', animation: 'fadeIn 0.3s ease-in-out'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem'}}>
               <h3 style={{margin: 0, color: 'var(--primary)', fontSize: '1.5rem'}}>{currentConditionData.name}</h3>
            </div>
            
            <div className="detail-section" style={{marginBottom: '1.5rem'}}>
              <h4 style={{color: 'var(--text)', marginBottom: '0.5rem', fontSize: '1.1rem'}}>Expert Analysis</h4>
              <p style={{color: 'var(--text-muted)', lineHeight: 1.6, margin: 0}}>{currentConditionData.symptom_describe}</p>
            </div>

            <div className="detail-section" style={{marginBottom: '1.5rem', background: 'rgba(79, 70, 229, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(79, 70, 229, 0.2)'}}>
              <h4 style={{color: 'var(--primary)', marginBottom: '0.5rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center'}}>
                ✨ Product Recommendations
              </h4>
              <p style={{color: 'var(--text)', lineHeight: 1.6, margin: 0, fontWeight: 500}}>{currentConditionData.product_recommendations}</p>
            </div>

            <div className="detail-section" style={{marginBottom: '1.5rem'}}>
              <h4 style={{color: 'var(--text)', marginBottom: '0.5rem', fontSize: '1.1rem'}}>Nursing Methods</h4>
              <p style={{color: 'var(--text-muted)', lineHeight: 1.6, margin: 0}}>{currentConditionData.nursing_methods}</p>
            </div>

            <div className="detail-section" style={{marginBottom: '1.5rem'}}>
              <h4 style={{color: 'var(--text)', marginBottom: '0.5rem', fontSize: '1.1rem'}}>Impact & Severity</h4>
              <p style={{color: 'var(--text-muted)', lineHeight: 1.6, margin: 0}}>{currentConditionData.symptom_impact}</p>
            </div>

            <div className="detail-section">
              <h4 style={{color: 'var(--text)', marginBottom: '0.5rem', fontSize: '1.1rem'}}>Improvement Path</h4>
              <p style={{color: 'var(--text-muted)', lineHeight: 1.6, margin: 0}}>{currentConditionData.symptom_improve}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
