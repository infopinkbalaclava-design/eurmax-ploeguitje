export const ACTIVITIES = [
  { key: 'eat', label: 'eten', placeholder: 'wat en waar wil je eten?' },
  { key: 'drink', label: 'drinken', placeholder: 'wat en waar wil je drinken?' },
  { key: 'fun', label: 'fun', placeholder: 'wat en waar wil je iets leuks doen? (geen striptiz of seksdiensten)' }
];

export function validateActivityInput(inputs) {
  if (!inputs || typeof inputs !== 'object') {
    return { error: 'Ongeldige invoer' };
  }

  // Check required fields
  if (!inputs.date) {
    return { error: 'Kies een datum' };
  }

  // Validate each activity
  const forbidden = /strip|seks|sex|escort|prostitutie|hoer|porno|bordeel|red light|redlight|service/i;
  
  if (!inputs.eat || !inputs.eat.trim()) {
    return { error: 'Eten: Vul iets in' };
  }
  if (forbidden.test(inputs.eat)) {
    return { error: 'Eten: Invoer niet toegestaan' };
  }

  if (!inputs.drink || !inputs.drink.trim()) {
    return { error: 'Drinken: Vul iets in' };
  }
  if (forbidden.test(inputs.drink)) {
    return { error: 'Drinken: Invoer niet toegestaan' };
  }

  if (!inputs.fun || !inputs.fun.trim()) {
    return { error: 'Activiteit: Vul iets in' };
  }
  if (forbidden.test(inputs.fun)) {
    return { error: 'Activiteit: Invoer niet toegestaan' };
  }

  return { error: null };
}
