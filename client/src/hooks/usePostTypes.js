import { useEffect, useState } from 'react';
import { adminRequest, invalidateAdminCache } from '../api/adminClient';

let cachedTypes = null;
let cachedAt = 0;
let inflight = null;
const TTL_MS = 60_000;
const listeners = new Set();

export function notifyPostTypesChanged() {
  cachedTypes = null;
  cachedAt = 0;
  inflight = null;
  invalidateAdminCache('/post-types');
  listeners.forEach((fn) => fn());
}

export const invalidatePostTypesCache = notifyPostTypesChanged;

export function usePostTypes() {
  const [postTypes, setPostTypes] = useState(() => cachedTypes || []);
  const [loading, setLoading] = useState(!cachedTypes);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const onChange = () => setVersion((v) => v + 1);
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  }, []);

  useEffect(() => {
    let active = true;
    const now = Date.now();

    if (cachedTypes && now - cachedAt < TTL_MS) {
      setPostTypes(cachedTypes);
      setLoading(false);
      return;
    }

    if (!cachedTypes) setLoading(true);

    if (!inflight) {
      inflight = adminRequest('/admin/post-types', { skipCache: version > 0 })
        .then((res) => {
          const list = (res?.data || []).filter((t) => t.isActive !== false);
          cachedTypes = list;
          cachedAt = Date.now();
          return list;
        })
        .catch(() => cachedTypes || [])
        .finally(() => {
          inflight = null;
        });
    }

    inflight.then((list) => {
      if (!active) return;
      setPostTypes(list);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [version]);

  return { postTypes, loading };
}