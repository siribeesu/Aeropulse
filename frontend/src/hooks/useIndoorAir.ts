import { useState, useEffect } from 'react';
import { IndoorSolution, IndoorPlant, CADRCalculationResult } from '../types';
import { api } from '../api';

export const useIndoorAir = () => {
  const [solutions, setSolutions] = useState<IndoorSolution[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Free' | 'Low-budget' | 'Advanced'>('All');
  
  // CADR Calculator state
  const [roomLength, setRoomLength] = useState<number>(14);
  const [roomWidth, setRoomWidth] = useState<number>(12);
  const [ceilingHeight, setCeilingHeight] = useState<number>(9);
  const [ach, setAch] = useState<number>(4);
  const [cadrResult, setCadrResult] = useState<CADRCalculationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Plants state
  const [plantsData, setPlantsData] = useState<{ plants: IndoorPlant[]; scientific_summary: string } | null>(null);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      api.getIndoorSolutions().catch(() => []),
      api.getIndoorPlants().catch(() => null),
    ]).then(([solRes, plantRes]) => {
      if (isMounted) {
        setSolutions(solRes);
        setPlantsData(plantRes);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    api.calculatePurifierCADR(roomLength, roomWidth, ceilingHeight, ach)
      .then((res) => {
        if (isMounted) setCadrResult(res);
      })
      .catch((e) => console.error('CADR computation error:', e));

    return () => {
      isMounted = false;
    };
  }, [roomLength, roomWidth, ceilingHeight, ach]);

  const filteredSolutions = selectedCategory === 'All'
    ? solutions
    : solutions.filter((s) => s.category.toLowerCase() === selectedCategory.toLowerCase());

  return {
    solutions: filteredSolutions,
    allSolutionsCount: solutions.length,
    selectedCategory,
    setSelectedCategory,
    roomLength,
    setRoomLength,
    roomWidth,
    setRoomWidth,
    ceilingHeight,
    setCeilingHeight,
    ach,
    setAch,
    cadrResult,
    plantsData,
    loading,
  };
};
