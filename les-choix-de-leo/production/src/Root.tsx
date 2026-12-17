import React from 'react';
import {Composition} from 'remotion';
import {KitTest, FaceTest} from './dev/KitTest';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="KitTest" component={KitTest} durationInFrames={300} fps={30} width={1920} height={1080} />
      <Composition id="FaceTest" component={FaceTest} durationInFrames={30} fps={30} width={1920} height={1080} />
    </>
  );
};
