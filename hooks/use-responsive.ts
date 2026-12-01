import { Platform, useWindowDimensions } from 'react-native';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop' | 'largeDesktop';

export interface ResponsiveInfo {
  width: number;
  height: number;
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLargeDesktop: boolean;
  isWide: boolean; // tablet or larger (>= 768)
  isWeb: boolean;
  showSidebar: boolean;
  contentMaxWidth: number;
}

/**
 * Responsive breakpoint hook aligned with standard web/mobile breakpoints:
 * - Mobile: 320px - 767px
 * - Tablet: 768px - 1023px
 * - Desktop: 1024px - 1439px
 * - Large Desktop: >= 1440px
 */
export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';

  let breakpoint: Breakpoint = 'mobile';
  if (width >= 1440) {
    breakpoint = 'largeDesktop';
  } else if (width >= 1024) {
    breakpoint = 'desktop';
  } else if (width >= 768) {
    breakpoint = 'tablet';
  }

  const isMobile = breakpoint === 'mobile';
  const isTablet = breakpoint === 'tablet';
  const isDesktop = breakpoint === 'desktop';
  const isLargeDesktop = breakpoint === 'largeDesktop';
  const isWide = !isMobile;

  // Use sidebar navigation on web tablet/desktop; preserve bottom tabs on mobile & native apps
  const showSidebar = isWeb && isWide;

  const contentMaxWidth = isLargeDesktop ? 1280 : isDesktop ? 1120 : 960;

  return {
    width,
    height,
    breakpoint,
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    isWide,
    isWeb,
    showSidebar,
    contentMaxWidth,
  };
}
