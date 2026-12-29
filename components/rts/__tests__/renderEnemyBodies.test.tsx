import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import * as casters from '../map/units/renderCasterBodies';
import * as elites from '../map/units/renderEliteBodies';

const unit = { hp: 5, maxHp: 10, x: 1, y: 1, targetX: 1, targetY: 1 };

describe('elite and caster body renderers', () => {
  it.each([
    [elites.renderTrollBody, {}, 'TROLL'],
    [elites.renderWarchiefBody, {}, 'WARCHIEF'],
    [elites.renderWarlordBody, { lastWarCryAt: 0 }, 'WARLORD'],
    [casters.renderSiegeBody, { siegeType: 'demolisher' }, 'DEMOLISHER'],
    [casters.renderSiegeBody, {}, 'WAR RAM'],
    [casters.renderShamanBody, {}, 'SHAMAN'],
    [casters.renderNecromancerBody, {}, 'NECROMANCER'],
    [casters.renderWitchDoctorBody, {}, 'WITCH DOCTOR'],
    [casters.renderSapperBody, {}, 'SAPPER'],
  ])('labels the body %#', (draw, extra, label) => {
    const body = (draw as (u: object, x: number, y: number) => React.ReactNode)(
      { ...unit, ...extra },
      100,
      50
    );
    expect(render(<svg>{body}</svg>).container.textContent).toContain(label);
  });
});
