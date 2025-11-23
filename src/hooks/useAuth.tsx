import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

let AuthContext = React.createContext<any>(null);

export const AuthProvider = ({ children }: { children: any }) => {
  let [token, setToken] = React.useState(localStorage.getItem('token'));
  let [userInfo, setUserInfo] = React.useState(undefined);

  const signin = (token: string, callback: any) => {
    setToken(token);
    localStorage.setItem('token', token);
    callback();
  };

  const signout = (callback: any) => {
    setToken(null);
    localStorage.removeItem('token');
    if (callback != null) {
      callback();
    }
  };

  const isAuthenticated = () => {
    return token != null;
  };

  useEffect(() => {
    fetch('/api/v1/users/whoami', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
    )
      .then((response) => {
        if (response.status === 200) {
          response.json().then((data) => {
            setUserInfo(data);
          })
        } else {
          signout(null)
        }
      })
      .catch((error) => {
        console.error(error);
      });
  }, [token]);

  const value = { token, userInfo, signin, signout, isAuthenticated };

  return <AuthContext value={value}>{children}</AuthContext>;
};

export const useAuth = () => {
  return React.useContext(AuthContext);
};

export function RequireAuth({ children }: { children: any }) {
  let auth = useAuth();
  let location = useLocation();

  if (!auth.token) {
    // Redirect them to the /login page, but save the current location they were
    // trying to go to when they were redirected. This allows us to send them
    // along to that page after they login, which is a nicer user experience
    // than dropping them off on the home page.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}