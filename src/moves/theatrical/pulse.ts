import anime from 'animejs'

export function addPulse(timeline: anime.AnimeTimelineInstance, targetId: string, scale = 1.2): void {
  timeline
    .add({
      targets: targetId,
      scale,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    .add({
      targets: targetId,
      scale: 1,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    .add({
      targets: targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
    .add({
      targets: targetId,
      direction: 'alternate',
      easing: 'easeOutElastic(1, .6)',
    })
}
