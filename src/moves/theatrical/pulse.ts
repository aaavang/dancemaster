import anime from 'animejs'

export function addPulse(timeline: anime.AnimeTimelineInstance, targetId: string): void {
  timeline
    .add({
      targets: targetId,
      scale: 1.2,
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
