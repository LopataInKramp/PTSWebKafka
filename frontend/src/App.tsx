import React from 'react';
import Signup from './components/Signup';
import ActionButton from './components/ActionButton';

const App: React.FC = () => {
  return (
    <div>
      <h1>Welcome to the Web App</h1>
      <Signup />
      <ActionButton />
    </div>
  );
};

export default App;