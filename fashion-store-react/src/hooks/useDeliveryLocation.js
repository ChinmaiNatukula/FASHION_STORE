import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'fashion-store:location';

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function persist(loc) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  } catch {
    /* storage unavailable – location just won't persist */
  }
}

export function formatLocation(loc) {
  if (!loc) return '';
  return [loc.city, loc.pincode].filter(Boolean).join(' ');
}

async function reverseGeocode(lat, lon) {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('reverse geocode failed');
  const d = await res.json();
  return {
    city: d.city || d.locality || d.principalSubdivision || 'Current location',
    region: d.principalSubdivision || '',
    pincode: d.postcode || ''
  };
}

async function lookupPincode(pin) {
  const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
  const data = await res.json();
  const office = data?.[0]?.PostOffice?.[0];
  if (!office) throw new Error('unknown pincode');
  return { city: office.District || office.Block || office.Name, region: office.State || '', pincode: pin };
}

/**
 * Delivery location for the navbar.
 * status: 'idle' | 'detecting' | 'error'
 */
export default function useDeliveryLocation() {
  const [location, setLocation] = useState(readStored);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const tried = useRef(false);

  const save = useCallback((loc) => {
    setLocation(loc);
    persist(loc);
  }, []);

  const detect = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setMessage('This browser cannot share your location. Enter a city or PIN code instead.');
      return;
    }
    setStatus('detecting');
    setMessage('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude, longitude } = coords;
        try {
          const place = await reverseGeocode(latitude, longitude);
          save({ ...place, source: 'gps' });
        } catch {
          save({
            city: `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`,
            region: '',
            pincode: '',
            source: 'gps'
          });
        }
        setStatus('idle');
      },
      (err) => {
        setStatus('error');
        setMessage(
          err.code === 1
            ? 'Location access is blocked. Allow it in your browser, or enter a city or PIN code.'
            : 'Could not find your location. Enter a city or PIN code instead.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  }, [save]);

  const setManual = useCallback(
    async (text) => {
      const value = text.trim();
      if (!value) return false;
      setStatus('detecting');
      setMessage('');
      try {
        if (/^\d{6}$/.test(value)) {
          save({ ...(await lookupPincode(value)), source: 'manual' });
        } else {
          save({ city: value, region: '', pincode: '', source: 'manual' });
        }
        setStatus('idle');
        return true;
      } catch {
        setStatus('error');
        setMessage('We could not find that PIN code. Check it and try again.');
        return false;
      }
    },
    [save]
  );

  // Refresh automatically on first load unless the person picked a place by hand.
  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    if (!location || location.source === 'gps') detect();
  }, [detect, location]);

  return { location, status, message, detect, setManual };
}
