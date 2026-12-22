/* Static markup for the contract register (sections 1 to 7 and the profile drawer). ./engine.js fills it in. */
export function registerMarkup(o: { updated: string; sample: boolean }): string {
  const updated = o.updated;
  const sample = o.sample ? '<p class="samplebar" role="note"><b>Development preview with sample data.</b> The records below are illustrative and are not real contracts, companies or figures.</p>' : "";
  return `<!-- 1 introduction and national statistics -->
<section class="band intro" id="overview">
 <div class="wrap">
  <p class="eyebrow">Industry Intelligence</p>
  <div class="introgrid">
   <div>
    <h1>Afghanistan Mining and Petroleum Contract Register</h1>
    <p class="lede">A structured register of publicly disclosed mining and petroleum contracts in Afghanistan, compiled by Zarvan Consultancy from official announcements and published sources. Each record shows the commodity, provinces, contracting parties and the sources it rests on, and can be filtered, compared and downloaded.</p>
   </div>
   <div>
    <div class="seg main" role="group" aria-label="Sector"><button type="button" data-s="" aria-pressed="true">All contracts</button><button type="button" data-s="M" aria-pressed="false">Mining</button><button type="button" data-s="P" aria-pressed="false">Petroleum</button></div>
    <p class="lede" id="finding" aria-live="polite"></p>
   </div>
  </div>
  <div class="figs" id="figs"></div>
  <dl class="facts"><div><dt>Last updated</dt><dd>${updated}</dd></div><div><dt>Contracts recorded</dt><dd id="mcount"></dd></div><div><dt>Method</dt><dd><a href="#method">Sources and methodology</a></dd></div><div class="dl"><button type="button" class="btn solid" data-dl="xlsx-all">Download the register (Excel)</button></div></dl>${sample}
 </div>
</section>

<!-- 2 map -->
<section class="band" id="map-section" style="padding-top:0">
 <div class="wrap mapgrid">
  <div class="mapbox" id="mapbox">
   <div class="mapbar">
    <label><span class="fine" style="margin-right:6px">Shade by</span><select id="mapview" aria-label="Map shading"><option value="lead">Leading commodity</option><option value="count">Number of contracts</option></select></label>
    <div class="zoom" role="group" aria-label="Map controls"><button type="button" class="btn" id="zin" aria-label="Zoom in">+</button><button type="button" class="btn" id="zout" aria-label="Zoom out">−</button><button type="button" class="btn" id="zreset">Reset</button><button type="button" class="btn" id="zfull">Full screen</button></div>
   </div>
   <svg id="map" viewBox="0 0 1000 780" role="group" aria-label="Map of Afghanistan's 34 provinces. Select a province to filter the page."></svg>
   <div class="tip" id="tip"></div>
   <div class="key" id="key"></div>
  </div>
  <aside class="pp" id="pp" aria-live="polite"></aside>
 </div>
 <p class="wrap fine" style="margin-top:12px">Provinces are shaded as a whole from the provinces named in each contract. The map does not show contract areas or locations. Province boundaries: geoBoundaries (public domain).</p>
</section>

<nav class="scroll" aria-label="Page sections"><a href="#overview">Overview</a><a href="#map-section">Map</a><a href="#timeline">By year</a><a href="#commodities">Commodities</a><a href="#provinces">Provinces</a><a href="#petroleum">Petroleum</a><a href="#register">Register</a><a href="#method">Method</a><span class="f" id="navf"></span></nav>

<!-- 3 timeline -->
<section class="band" id="timeline">
 <div class="wrap">
  <div class="head"><div><h2>Contracts signed by year</h2><p class="lede" id="ylede" style="margin-top:4px">Annual distribution of mining and petroleum contracts, by date of signature.</p></div>
   <div class="ctl"><div class="seg lt" role="group" aria-label="Period"><button type="button" data-per="y" aria-pressed="true">Annual</button><button type="button" data-per="q" aria-pressed="false">Quarterly</button></div><div class="seg lt" role="group" aria-label="Sector"><button type="button" data-s="" aria-pressed="true">All contracts</button><button type="button" data-s="M" aria-pressed="false">Mining</button><button type="button" data-s="P" aria-pressed="false">Petroleum</button></div></div></div>
  <div class="yleg" id="yleg"></div>
  <div class="yc" id="yc"><svg id="ysvg" role="img" aria-label="Stacked column chart of contracts signed by year"></svg><div class="tip" id="ytip"></div></div>
  <p class="ysel" id="ysel"></p>
 </div>
</section>

<!-- 4 commodities -->
<section class="band" id="commodities" style="background:var(--paper)">
 <div class="wrap">
  <div class="head"><div><h2 id="comh">What is under contract</h2><p class="lede" id="comnote"></p></div><div class="btns"><button type="button" class="btn" data-dl="com-xlsx">Excel</button><button type="button" class="btn" data-dl="com-csv">CSV</button></div></div>
  <div class="stackbar" id="stack" aria-label="Commodity composition"></div>
  <div class="groups" id="groups"></div>
 </div>
</section>

<!-- 5 provinces -->
<section class="band" id="provinces">
 <div class="wrap">
  <div class="head"><div><h2 id="mxh">Where each commodity is contracted</h2><p class="lede">Circle area shows the number of contracts. An empty cell means no recorded contract. Select a cell to filter the register. A contract naming several provinces appears in each.</p></div><div class="btns"><button type="button" class="btn" data-dl="mx-xlsx">Excel</button><button type="button" class="btn" data-dl="mx-csv">CSV</button></div></div>
  <div class="mxtools"><label>Sort <select id="mxsort"><option value="total">Most contracts</option><option value="name">Province A to Z</option></select></label><button type="button" class="btn" id="mxall"></button></div>
  <div class="mx" tabindex="0" role="region" aria-label="Province by commodity table"><table id="mx"></table></div>
 </div>
</section>

<!-- 6 petroleum -->
<section class="band dark" id="petroleum">
 <div class="wrap">
  <div class="head"><div><h2 style="color:#fff">Petroleum exploration and production sharing contracts</h2><p class="lede">The bar compares contract area with the largest block in view. Each profile lists the work programme, with firm and conditional commitments kept apart, and the fiscal terms where published.</p></div><div class="btns"><button type="button" class="btn" data-dl="epsc-xlsx">Excel</button><button type="button" class="btn" data-dl="epsc-csv">CSV</button></div></div>
  <div class="blocks" id="blocks"></div>
 </div>
</section>

<!-- 7 register -->
<section class="band" id="register">
 <div class="wrap">
  <div class="head"><div><h2>Contract register</h2><p class="lede">Search and filters apply to every chart on the page. Each contract has a permanent link.</p></div></div>
  <div class="search"><input id="q" type="search" placeholder="Search by contract, reference, company, commodity, province, district or block" aria-label="Search the register"></div>
  <div class="facets" id="facets"></div>
  <div class="chips" id="chips"></div>
  <div class="rtools">
   <span class="count" id="count" aria-live="polite"></span>
   <div class="btns"><div class="view" role="group" aria-label="View"><button type="button" data-view="table" aria-pressed="true">Table</button><button type="button" data-view="cards" aria-pressed="false">Cards</button></div>
   <button type="button" class="btn" data-dl="xlsx">Excel (filtered)</button><button type="button" class="btn" data-dl="csv">CSV (filtered)</button><button type="button" class="btn" data-dl="print">Print or PDF</button><button type="button" class="btn" id="copy">Copy link</button></div>
  </div>
  <div id="reglist"></div>
  <div class="pager" id="pager"></div>
 </div>
</section>

<div class="drawer" id="drawer"><aside class="dp" role="dialog" aria-modal="true" aria-labelledby="dt"><div id="db"></div></aside></div>

`;
}
