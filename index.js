// substrate-delegate: DELEGATE opcode
// Grants a capability to another node. Capabilities are attenuatable
// (sub-capabilities can be derived) and revocable.

const { fnv1a64Hex } = require('@superinstance/observation-primitive');

function delegate(delegator, delegate, capabilities) {
  if (!delegator?.id && typeof delegator !== 'string') {
    throw new Error('delegate requires delegator with id');
  }
  if (!delegate?.id && typeof delegate !== 'string') {
    throw new Error('delegate requires delegate with id');
  }
  if (!Array.isArray(capabilities) || capabilities.length === 0) {
    throw new Error('delegate requires non-empty capabilities array');
  }
  
  const delegatorId = typeof delegator === 'string' ? delegator : delegator.id;
  const delegateId = typeof delegate === 'string' ? delegate : delegate.id;
  const time = Date.now();

  const validCaps = capabilities.every(c => 
    typeof c === 'string' && c.length > 0
  );
  if (!validCaps) {
    throw new Error('delegate requires string capabilities (e.g., ["read.observation", "write.attestation"])');
  }

  const receipt = {
    type: 'delegation',
    id: fnv1a64Hex(JSON.stringify({
      from: delegatorId,
      to: delegateId,
      caps: capabilities.sort(),
      t: time,
    })),
    from: delegatorId,
    to: delegateId,
    capabilities,
    time,
    is_revocable: true,
    is_attenuatable: true, // can be downgraded later
  };

  return receipt;
}

module.exports = { delegate };
