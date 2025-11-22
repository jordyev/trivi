
export const generateLoveLetter = async (): Promise<string> => {
  // Simulating a small delay to maintain the "magic invocation" loading effect
  await new Promise(resolve => setTimeout(resolve, 1500));

  return "Había una vez, en un majestuoso reino 🏰, mi princesa Liz, la doctora más brillante. Sus manos, cual varitas mágicas ✨, sanaban todo mal. Yo, Jordy, su leal caballero, la amaba con una locura épica. Cada sonrisa suya era un hechizo de amor que ataba mi alma a la suya, eterno e irrompible. Ella, mi hada sanadora 🧚‍♀️, no necesitaba corona, sino mi devoción. Y vivieron felices para siempre";
};
