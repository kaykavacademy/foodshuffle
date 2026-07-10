import { RouterProvider } from 'react-router-dom';
import { AppBootstrap } from './app/AppBootstrap';
import { router } from './app/router';
import { ToastContainer } from './components/Toast';

function App() {
  return (
    <AppBootstrap>
      <RouterProvider router={router} />
      <ToastContainer />
    </AppBootstrap>
  );
}

export default App;
