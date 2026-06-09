import React from 'react';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued';

const DiffViewerComponent = ({ oldCode, newCode, oldFileName, newFileName }) => {
  const newStyles = {
    variables: {
      dark: {
        diffViewerBackground: '#1e1e1e',
        diffViewerColor: '#d4d4d4',
        addedBackground: '#044B53',
        addedColor: 'white',
        removedBackground: '#632F34',
        removedColor: 'white',
        wordAddedBackground: '#055d67',
        wordRemovedBackground: '#7d383f',
        addedGutterBackground: '#034148',
        removedGutterBackground: '#4d2328',
        gutterBackground: '#1e1e1e',
        gutterBackgroundDark: '#1e1e1e',
        emptyLineBackground: '#1e1e1e',
      }
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'auto' }}>
      <ReactDiffViewer
        oldValue={oldCode || ''}
        newValue={newCode || ''}
        splitView={true}
        useDarkTheme={true}
        styles={newStyles}
        leftTitle={oldFileName || 'Local'}
        rightTitle={newFileName || 'Remoto'}
        compareMethod={DiffMethod.WORDS}
      />
    </div>
  );
};

export default DiffViewerComponent;
