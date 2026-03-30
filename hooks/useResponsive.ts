import { useState, useEffect, useMemo } from 'react';
import { Dimensions, Platform } from 'react-native';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

interface ResponsiveValues {
  width: number;
  height: number;
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isWeb: boolean;
  contentMaxWidth: number;
  columns: number;
  cardWidth: number;
  horizontalPadding: number;
  fontSize: (mobile: number, tablet?: number, desktop?: number) => number;
  spacing: (mobile: number, tablet?: number, desktop?: number) => number;
  value: <T>(mobile: T, tablet?: T, desktop?: T) => T;
}

export function useResponsive(): ResponsiveValues {
  const [dimensions, setDimensions] = useState({
    width: Dimensions.get('window').width || 375,
    height: Dimensions.get('window').height || 667,
  });

  useEffect(() => {
    const update = () => {
      const { width, height } = Dimensions.get('window');
      setDimensions({ width: Math.max(1, width), height: Math.max(1, height) });
    };
    update();
    const sub = Dimensions.addEventListener('change', update);
    return () => sub?.remove();
  }, []);

  return useMemo(() => {
    const { width, height } = dimensions;
    const isWeb = Platform.OS === 'web';

    let breakpoint: Breakpoint = 'mobile';
    if (width >= 1024) breakpoint = 'desktop';
    else if (width >= 600) breakpoint = 'tablet';

    const isMobile = breakpoint === 'mobile';
    const isTablet = breakpoint === 'tablet';
    const isDesktop = breakpoint === 'desktop';

    const contentMaxWidth = isDesktop ? 960 : isTablet ? 720 : width;
    const columns = isDesktop ? 3 : isTablet ? 2 : 1;
    const horizontalPadding = isDesktop ? 32 : isTablet ? 24 : 16;

    const effectiveWidth = Math.min(width, contentMaxWidth) - horizontalPadding * 2;
    const gap = isDesktop ? 16 : isTablet ? 14 : 12;
    const cardWidth = columns > 1
      ? (effectiveWidth - gap * (columns - 1)) / columns
      : effectiveWidth;

    function resolve<T>(mobile: T, tablet?: T, desktop?: T): T {
      if (isDesktop) return desktop ?? tablet ?? mobile;
      if (isTablet) return tablet ?? mobile;
      return mobile;
    }

    return {
      width,
      height,
      breakpoint,
      isMobile,
      isTablet,
      isDesktop,
      isWeb,
      contentMaxWidth,
      columns,
      cardWidth,
      horizontalPadding,
      fontSize: (m, t?, d?) => resolve(m, t, d),
      spacing: (m, t?, d?) => resolve(m, t, d),
      value: resolve,
    };
  }, [dimensions]);
}
