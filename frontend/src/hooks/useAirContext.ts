import { useContext } from 'react';
import { AirContext, AirContextType } from '../context/airContextDefinition';

export const useAirContext = (): AirContextType => {
  const context = useContext(AirContext);
  if (!context) {
    throw new Error('useAirContext must be used within an AirProvider');
  }
  return context;
};
