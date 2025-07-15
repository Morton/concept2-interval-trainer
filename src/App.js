import logo from './logo.svg';
import './App.css';
import RowerMonitor from './RowerMonitor';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          <RowerMonitor />
        </p>
      </header>
    </div>
  );
}

export default App;
