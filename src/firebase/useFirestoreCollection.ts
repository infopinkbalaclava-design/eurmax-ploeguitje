import { useEffect, useState } from 'react';
import type { DocumentData, Query } from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';

type WithId<T> = T & { id: string };

export const useFirestoreCollection = <T extends DocumentData>(
  queryRef: Query<T> | Query<DocumentData> | null | undefined,
) => {
  const [data, setData] = useState<WithId<T>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!queryRef) {
      setData([]);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onSnapshot(
      queryRef,
      (snapshot) => {
  const items = snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as T) }));
  setData(items);
        setLoading(false);
      },
      (err) => {
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [queryRef]);

  return { data, loading, error };
};
