import {
  combineAreasDomain,
  combineDotsDomain,
  combineLinesDomain,
  filterReferenceElements,
  mergeDomains,
} from '../core/state/selectors/axisSelectors.js';
import { extras } from './extras.js';

/** Every component at a fixed value calls this, because it can make an axis longer. */
export function enableReferences() {
  extras.domainOfReferences = (references, kind, id) => {
    const own = filterReferenceElements(references, kind, id);
    return mergeDomains(
      combineDotsDomain(
        own.filter((settings) => settings.element === 'dot'),
        kind,
      ),
      combineAreasDomain(
        own.filter((settings) => settings.element === 'area'),
        kind,
      ),
      combineLinesDomain(
        own.filter((settings) => settings.element === 'line'),
        kind,
      ),
    );
  };
}
