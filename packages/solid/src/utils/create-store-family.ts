
export type StoreFamily<TArguments extends unknown[], TStoreType> = {
 (...args: TArguments): TStoreType;
 delete: (...args: TArguments) => boolean;
};

export function createStoreFamily<TArguments extends unknown[], TStoreType>(
 initializeStore: (...args: TArguments) => TStoreType,
 getKey?: (...args: TArguments) => unknown,
): StoreFamily<TArguments, TStoreType> {
 const empty = Symbol("empty");
 const stores = new Map<unknown, TStoreType>();

 const _getKey =
   getKey ??
   ((...args: TArguments) =>
     args.length === 0
       ? empty
       : args.length === 1
         ? args[0]
         : JSON.stringify(args));

 return Object.assign(
   (...args: TArguments) => {
     const key = _getKey(...args);
     
     if (!stores.has(key)) {
       const newStore = initializeStore(...args);
       stores.set(key, newStore);
       return newStore;
     }
     
     return stores.get(key)!;
   },
   { 
     delete: (...args: TArguments) => {
       const key = _getKey(...args);
       return stores.delete(key);
     }
   },
 );
}
