/** Whether the sky is dark enough at this hour for light text. */
export const isNight = (hour: number) => hour < 6.4 || hour > 17.2;
