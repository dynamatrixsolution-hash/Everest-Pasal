import React, { useRef, useState, useCallback } from 'react';
import { UploadCloud, X, RefreshCw, CheckCircle, AlertCircle, Link } from 'lucide-react';
import { uploadImageFile, deleteUploadedAsset, UploadedAssetResult } from '../../utils/documentExport.js';

export interface ImageUploadInputProps {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
  onUploadComplete?: (asset: UploadedAssetResult) => void;
  category?: string;
  folder?: string;
  publicId?: string;
  required?: boolean;
  helperText?: string;
  placeholder?: string;
  disabled?: boolean;
}

export const ImageUploadInput: React.FC<ImageUploadInputProps> = ({
  label = 'Upload Image',
  value = '',
  onChange,
  onUploadComplete,
  category,
  folder,
  publicId: externalPublicId,
  required = false,
  helperText = 'Supports PNG, JPG, WebP, GIF, SVG up to 10MB',
  placeholder = 'https://...',
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);
  const [activePublicId, setActivePublicId] = useState<string | undefined>(externalPublicId);

  const handleFileProcess = useCallback(
    async (file: File) => {
      setErrorMsg(null);
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Please select a valid image file (PNG, JPG, WebP, GIF, SVG).');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg('Image size exceeds 10MB limit.');
        return;
      }

      try {
        setIsUploading(true);
        const result = await uploadImageFile(file, {
          category,
          folder,
          previousPublicId: activePublicId || externalPublicId,
        });
        if (result && result.url) {
          setActivePublicId(result.publicId);
          onChange(result.url);
          onUploadComplete?.(result);
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Cloudinary upload failed. Please try again.');
      } finally {
        setIsUploading(false);
      }
    },
    [onChange, onUploadComplete, category, folder, activePublicId, externalPublicId]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    const idToDelete = activePublicId || externalPublicId;
    if (idToDelete) {
      deleteUploadedAsset(idToDelete).catch(() => { });
    }
    setActivePublicId(undefined);
    onChange('');
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ marginBottom: '16px', fontFamily: "'Poppins', sans-serif" }}>
      {/* Label & URL toggle bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <label style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
          {label} {required && <span style={{ color: '#EF4444' }}>*</span>}
        </label>
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          style={{
            background: 'none',
            border: 'none',
            color: '#0B4EA2',
            fontSize: '11px',
            fontWeight: 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: 0,
          }}
        >
          <Link size={12} /> {showUrlInput ? 'Use file uploader' : 'Enter URL instead'}
        </button>
      </div>

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleInputChange}
        disabled={disabled || isUploading}
        style={{ display: 'none' }}
      />

      {/* Mode A: Direct URL Input */}
      {showUrlInput ? (
        <div>
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '13px',
              boxSizing: 'border-box',
              outline: 'none',
            }}
          />
          {value && (
            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img
                src={value}
                alt="Preview"
                style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #E2E8F0' }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <span style={{ fontSize: '11px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle size={12} /> Valid preview URL
              </span>
            </div>
          )}
        </div>
      ) : (
        /* Mode B: Visual Uploader & Dropzone */
        <div>
          {value ? (
            /* Selected / Uploaded State with Preview */
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 14px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={value}
                  alt="Upload preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {value.split('/').pop() || 'Selected image'}
                </div>
                <div style={{ fontSize: '11px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <CheckCircle size={12} /> Ready & saved to system
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading || disabled}
                    style={{
                      background: 'none',
                      border: '1px solid #CBD5E1',
                      borderRadius: '5px',
                      padding: '3px 8px',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: '#0F172A',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <RefreshCw size={11} /> Change
                  </button>
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={isUploading || disabled}
                    style={{
                      background: 'none',
                      border: '1px solid #FCA5A5',
                      borderRadius: '5px',
                      padding: '3px 8px',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: '#DC2626',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <X size={11} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Empty Dropzone / Selector */
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: dragActive ? '2px dashed #0B4EA2' : '2px dashed #CBD5E1',
                backgroundColor: dragActive ? '#EFF6FF' : '#F8FAFC',
                borderRadius: '8px',
                padding: '24px 16px',
                textAlign: 'center',
                cursor: disabled || isUploading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {isUploading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      border: '3px solid #CBD5E1',
                      borderTopColor: '#0B4EA2',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                    }}
                  />
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#0B4EA2' }}>Uploading image to storage...</span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#0B4EA2',
                    }}
                  >
                    <UploadCloud size={20} />
                  </div>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#0B4EA2' }}>Click to browse</span>
                    <span style={{ fontSize: '13px', color: '#64748B' }}> or drag and drop</span>
                  </div>
                  <span style={{ fontSize: '11px', color: '#94A3B8' }}>{helperText}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div style={{ marginTop: '6px', fontSize: '11.5px', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <AlertCircle size={13} /> {errorMsg}
        </div>
      )}
    </div>
  );
};
