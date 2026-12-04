import { tileToSvg } from '../../game/map';
import type { PlacedBuilding } from '../../game/types';
import { renderBallista } from './renderBallista';
import { renderBarracks } from './renderBarracks';
import { renderBlacksmith } from './renderBlacksmith';
import { renderConstructionSite } from './renderConstructionSite';
import { renderFrostTower } from './renderFrostTower';
import { renderGenericBuilding } from './renderGenericBuilding';
import { renderGranary } from './renderGranary';
import { renderMarket } from './renderMarket';
import { renderPoisonTower } from './renderPoisonTower';
import { renderSiegeWorkshop } from './renderSiegeWorkshop';
import { renderSpikeTrap } from './renderSpikeTrap';
import { renderStable } from './renderStable';
import { renderWall } from './renderWall';
import { renderWindmill } from './renderWindmill';
import type { BuildingsLayerProps } from './types';

// Picks the drawing for one placed building.
export function renderPlacedBuilding(
  b: PlacedBuilding,
  props: BuildingsLayerProps
) {
  const { isoX, isoY } = tileToSvg(b.x, b.y);
  // Show scaffold during construction
  if (b.constructing) return renderConstructionSite(b, isoX, isoY, props);
  if (b.type === 'wall') return renderWall(b, isoX, isoY, props);
  if (b.type === 'windmill') return renderWindmill(b, isoX, isoY);
  if (b.type === 'market') return renderMarket(b, isoX, isoY);
  if (b.type === 'siegeWorkshop') return renderSiegeWorkshop(b, isoX, isoY);
  if (b.type === 'barracks') return renderBarracks(b, isoX, isoY);
  if (b.type === 'stable') return renderStable(b, isoX, isoY);
  if (b.type === 'granary') return renderGranary(b, isoX, isoY);
  if (b.type === 'blacksmith') return renderBlacksmith(b, isoX, isoY);
  if (b.type === 'spikeTrap') return renderSpikeTrap(b, isoX, isoY, props);
  if (b.type === 'ballista') return renderBallista(b, isoX, isoY);
  if (b.type === 'poisonTower') return renderPoisonTower(b, isoX, isoY);
  if (b.type === 'frostTower') return renderFrostTower(b, isoX, isoY);
  return renderGenericBuilding(b, isoX, isoY, props);
}
