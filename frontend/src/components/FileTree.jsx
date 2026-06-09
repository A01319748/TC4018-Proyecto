import React, { useState } from 'react';
import { Folder, File, ChevronRight, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';

const FileTree = ({ files, currentPath, onFileSelect, activeFilePath }) => {
  if (!files || files.length === 0) return <div className="text-sm p-2 text-gray-500">No files found.</div>;

  return (
    <div>
      {files.map((file, index) => (
        <FileNode 
          key={index} 
          file={file} 
          onFileSelect={onFileSelect} 
          activeFilePath={activeFilePath} 
        />
      ))}
    </div>
  );
};

const FileNode = ({ file, onFileSelect, activeFilePath }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isSelected = activeFilePath === file.path;

  const handleClick = () => {
    if (file.isDirectory) {
      setIsOpen(!isOpen);
    } else {
      onFileSelect(file);
    }
  };

  return (
    <div>
      <div 
        className={clsx('file-node', isSelected && 'active')} 
        onClick={handleClick}
      >
        {file.isDirectory ? (
          isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />
        ) : (
          <span style={{ width: 16, display: 'inline-block' }}></span>
        )}
        
        {file.isDirectory ? <Folder size={16} className="text-blue-400" /> : <File size={16} />}
        <span className="truncate">{file.name}</span>
      </div>
      
      {/* For MVP, we are not loading subdirectories lazily yet. 
          We assume the backend returns flat files, or we handle depth later. 
          But the layout structure supports nesting if we pass children. */}
    </div>
  );
};

export default FileTree;
