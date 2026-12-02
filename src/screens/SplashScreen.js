import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Giữ màn hình chờ 1.5 giây rồi mờ dần mượt mà chuyển vào ứng dụng
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(() => {
        if (onFinish) onFinish();
      });
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View pointerEvents="none" style={[st.container, { opacity: fadeAnim }]}>
      <Animated.Image
        source={require('../../assets/splash.png')}
        style={st.splashImage}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const st = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999999,
  },
  splashImage: {
    width: width,
    height: height,
  },
});
