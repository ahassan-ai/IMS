import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions, PanResponder,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Point { x: number; y: number; }
interface PathData { points: Point[]; color: string; width: number; }

interface SignaturePadProps {
  onSave: (signatureData: string) => void;
  onCancel: () => void;
  title?: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PAD_WIDTH = SCREEN_WIDTH - 64;
const PAD_HEIGHT = 200;

export const SignaturePad: React.FC<SignaturePadProps> = ({
  onSave,
  onCancel,
  title = 'Signature',
}) => {
  const [paths, setPaths] = useState<PathData[]>([]);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const [hasDrawn, setHasDrawn] = useState(false);
  const pathRef = useRef<Point[]>([]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        pathRef.current = [{ x: locationX, y: locationY }];
        setCurrentPath([{ x: locationX, y: locationY }]);
        setHasDrawn(true);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const newPoint = { x: locationX, y: locationY };
        pathRef.current = [...pathRef.current, newPoint];
        setCurrentPath([...pathRef.current]);
      },
      onPanResponderRelease: () => {
        if (pathRef.current.length > 0) {
          setPaths((prev) => [...prev, { points: pathRef.current, color: '#111827', width: 2 }]);
          setCurrentPath([]);
          pathRef.current = [];
        }
      },
    }),
  ).current;

  const pathToSvg = (path: PathData, index: number) => {
    if (path.points.length < 2) return null;
    const d = path.points
      .map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`))
      .join(' ');
    return (
      <Path
        key={index}
        d={d}
        stroke={path.color}
        strokeWidth={path.width}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };

  const currentPathToSvg = () => {
    if (currentPath.length < 2) return null;
    const d = currentPath
      .map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`))
      .join(' ');
    return (
      <Path
        d={d}
        stroke="#111827"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };

  const handleClear = () => {
    setPaths([]);
    setCurrentPath([]);
    setHasDrawn(false);
  };

  const handleSave = () => {
    if (!hasDrawn) return;
    const allPoints = paths.flatMap((p) => p.points);
    const sigData = JSON.stringify({
      version: 1,
      points: allPoints,
      bounds: {
        width: PAD_WIDTH,
        height: PAD_HEIGHT,
      },
      capturedAt: new Date().toISOString(),
    });
    onSave(sigData);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtn, !hasDrawn && styles.saveBtnDisabled]}
          disabled={!hasDrawn}
        >
          <Text style={[styles.saveText, !hasDrawn && styles.saveTextDisabled]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.padArea}>
        <View style={styles.pad} {...panResponder.panHandlers}>
          <Svg width={PAD_WIDTH} height={PAD_HEIGHT}>
            {paths.map(pathToSvg)}
            {currentPathToSvg()}
          </Svg>
          {!hasDrawn && (
            <View style={styles.placeholderOverlay} pointerEvents="none">
              <Text style={styles.placeholderText}>Sign here</Text>
              <Text style={styles.placeholderSub}>Draw your signature with your finger</Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          By signing, I confirm this is my electronic signature and consent to
          electronic processing of this document.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  cancelText: { color: '#6B7280', fontSize: 16 },
  title: { color: '#111827', fontSize: 18, fontWeight: '700' },
  saveBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveBtnDisabled: { backgroundColor: '#93C5FD' },
  saveText: { color: '#FFF', fontWeight: '600' },
  saveTextDisabled: { color: '#DBEAFE' },
  padArea: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  pad: {
    width: PAD_WIDTH,
    height: PAD_HEIGHT,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
    overflow: 'hidden',
  },
  placeholderOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: { color: '#D1D5DB', fontSize: 24, fontWeight: '300', marginBottom: 4 },
  placeholderSub: { color: '#D1D5DB', fontSize: 12 },
  clearBtn: { marginTop: 16, padding: 8 },
  clearText: { color: '#EF4444', fontSize: 14, fontWeight: '600' },
  disclaimer: {
    color: '#9CA3AF',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 32,
    lineHeight: 16,
  },
});
