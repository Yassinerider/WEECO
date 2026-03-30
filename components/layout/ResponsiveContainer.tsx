import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';

interface Props {
  children: ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
}

export function ResponsiveContainer({ children, style, noPadding }: Props) {
  const { contentMaxWidth, horizontalPadding, isDesktop, isTablet } = useResponsive();

  return (
    <View
      style={[
        styles.outer,
        (isDesktop || isTablet) && styles.centered,
        style,
      ]}
    >
      <View
        style={[
          styles.inner,
          { maxWidth: contentMaxWidth },
          !noPadding && { paddingHorizontal: horizontalPadding },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

interface GridProps {
  children: ReactNode;
  gap?: number;
  style?: ViewStyle;
}

export function ResponsiveGrid({ children, gap = 14, style }: GridProps) {
  const { columns } = useResponsive();

  return (
    <View style={[styles.grid, { gap }, style]}>
      {React.Children.map(children, (child) =>
        child ? (
          <View style={{ width: columns > 1 ? `${(100 - (columns - 1) * 2) / columns}%` as any : '100%' }}>
            {child}
          </View>
        ) : null
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: '100%',
  },
  centered: {
    alignItems: 'center',
  },
  inner: {
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
