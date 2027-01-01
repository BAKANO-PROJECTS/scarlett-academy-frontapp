<template>
  <div class="payment-trust">
    <span><i class="fa-solid fa-lock" aria-hidden="true"></i> Pago seguro con PayPhone</span>
    <span class="cards">
      <img src="/letts/pagos/visa.svg" alt="Visa" width="40" height="26" />
      <img src="/letts/pagos/mastercard.svg" alt="Mastercard" width="40" height="26" />
    </span>
  </div>
</template>

<style scoped lang="scss">
.payment-trust {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: .4rem .7rem;
  color: $letts-cacao;
  font-size: .8rem;
  font-weight: 600;
  line-height: 1.4;
}
span { display: inline-flex; align-items: center; gap: .4rem; }
i { font-size: .85em; }
.cards {
  gap: .1rem;
  padding-inline: .25rem;
  background: white;
  border-radius: .45rem;
  box-shadow: 0 0 0 1px rgba($letts-cacao, .09);
}
img { display: block; }
</style>
