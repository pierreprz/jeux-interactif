import React from 'react';
import {Composition} from 'remotion';
import {KitTest, FaceTest} from './dev/KitTest';
import {SetGallery, SET_COUNT} from './dev/SetGallery';
import {Sprite, SPRITE_SIZE} from './dev/Sprites';
import {VIDEO_DEFS} from './videos';
import {VideoShell, timelineOf} from './videos/common';

/** Les props doivent rester sérialisables : on passe l'identifiant, pas la définition. */
const VideoById: React.FC<{id: string}> = ({id}) => {
  const def = VIDEO_DEFS.find((d) => d.id === id);
  if (!def) throw new Error('Vidéo inconnue : ' + id);
  return <VideoShell def={def} />;
};
import {FPS, H, W} from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {VIDEO_DEFS.map((def) => (
        <Composition
          key={def.id}
          id={def.id}
          component={VideoById}
          defaultProps={{id: def.id}}
          durationInFrames={timelineOf(def).duration}
          fps={FPS}
          width={W}
          height={H}
        />
      ))}
      <Composition id="KitTest" component={KitTest} durationInFrames={300} fps={30} width={1920} height={1080} />
      <Composition id="SetGallery" component={SetGallery} durationInFrames={SET_COUNT} fps={30} width={1920} height={1080} />
      <Composition id="FaceTest" component={FaceTest} durationInFrames={30} fps={30} width={1920} height={1080} />
      <Composition id="Sprite" component={Sprite} defaultProps={{name: 'leo-wave'}} durationInFrames={1} fps={30} width={SPRITE_SIZE.w} height={SPRITE_SIZE.h} />
    </>
  );
};
