export function generateRandomUser() {
  const rand = Math.floor(Math.random() * 100000);

  return {
    name: `Test User ${rand}`,
    address: `Street ${rand}`,
    city: 'TestCity',
    state: 'TS',
    zipCode: `${10000 + (rand % 90000)}`,
    cardType: 'Visa',
    cardNumber: `${4000000000000000 + rand}`,
    cardMonth: '11',
    cardYear: '2028',
    nameOnCard: `Card User ${rand}`,
  };
}
