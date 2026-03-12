import React from 'react';
import { Camera, Sun, Zap } from 'lucide-react';

const UploadCard = ({ title, description, icon: Icon, file, onUpload, id }) => {
  const [preview, setPreview] = React.useState(null);

  React.useEffect(() => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  }, [file]);

  return (
    <div className={`glass-panel upload-card ${file ? 'has-file' : ''}`}>
      <input
        type="file"
        id={id}
        className="file-input"
        accept="image/*"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onUpload(e.target.files[0]);
          }
        }}
      />
      
      {!preview ? (
        <>
          <Icon size={48} className="upload-icon" />
          <h3>{title}</h3>
          <p>{description}</p>
          <span className="control-btn" style={{position: 'relative', zIndex: 10}}>Click or Drag</span>
        </>
      ) : (
        <>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <h3 style={{margin: 0}}>{title}</h3>
            <span style={{color: 'var(--success)'}}>Ready</span>
          </div>
          <img src={preview} alt={`${title} preview`} className="preview-image" />
        </>
      )}
    </div>
  );
};

const UploadSection = ({ images, onUpload }) => {
  return (
    <section className="upload-grid">
      <UploadCard
        id="normal-upload"
        title="Normal Light"
        description="Standard face photo for Acne, Wrinkles, Pores, and Dark circles."
        icon={Camera}
        file={images.normal}
        onUpload={(file) => onUpload('normal', file)}
      />
      <UploadCard
        id="texture-upload"
        title="Texture Light"
        description="Cross-polarized photo to identify Oiliness and specular reflections."
        icon={Zap}
        file={images.texture}
        onUpload={(file) => onUpload('texture', file)}
      />
      <UploadCard
        id="uv-upload"
        title="UV Light"
        description="UV illuminated photo for hidden Pigmentation and Blackheads."
        icon={Sun}
        file={images.uv}
        onUpload={(file) => onUpload('uv', file)}
      />
    </section>
  );
};

export default UploadSection;
