import React, { useEffect } from 'react';

const FeaturesContext = React.createContext<any>(null);

export const FeaturesProvider = ({ children }: { children: any }) => {
  const [features, setFeatures] = React.useState(null);

  useEffect(() => {
    fetch('/api/v1/features')
      .then((response) => response.json())
      .then((data) => {
        setFeatures(data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

  return (
    <FeaturesContext value={features}>
      {children}
    </FeaturesContext>
  );
};

export function useFeatures() {
  return React.useContext(FeaturesContext);
}