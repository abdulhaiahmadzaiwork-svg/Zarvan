import {t} from '../../i18n';
import { useReveal } from './useHomeMotion';
import captions from '../../i18n/diagram-captions.json';
export function ServiceDiagram({ index }: {
    index: number;
}) {
    const reveal = useReveal();
    return <div ref={reveal.ref} className={`hp-diagram hp-reveal ${reveal.revealed ? 'is-revealed' : ''}`}>
 <svg viewBox="0 0 480 240" role="img" aria-label={captions[index]}><g className="hp-svg-lines" fill="none">
 {index === 0 && <><path pathLength={1} d="M36 72Q110 46 184 75T334 66T444 70M36 116Q120 93 198 121T354 111T444 119M36 163Q125 140 218 168T444 160"/><path pathLength={1} d="M239 30V190M230 181L239 190L248 181M24 72V190M19 72H29M19 190H29"/><circle cx="239" cy="125" r="17"/></>}
 {index === 1 && <><path pathLength={1} d="M55 38H207V197H55ZM273 38H425V197H273ZM80 79H181M80 105H181M80 131H160M298 79H399M298 105H399M298 131H382M207 157H273M263 148L273 157L263 166"/></>}
 {index === 2 && <><path pathLength={1} d="M45 73H151V139H45ZM187 73H293V139H187ZM329 73H435V139H329ZM151 106H187M293 106H329M240 139V182H382V139"/></>}
 {index === 3 && <><path pathLength={1} d="M53 37H212V195H53ZM76 77H187M76 108H187M76 139H158M212 116H285M277 108L285 116L277 124M285 55H429V175H285ZM308 92H404M308 120H404M308 147H380"/></>}
 {index === 4 && <><path pathLength={1} d="M45 62H142V146H45ZM192 62H289V146H192ZM339 62H436V146H339ZM142 104H192M289 104H339M68 85H120M68 107H114M215 85H266M215 107H260M361 85H413M361 107H408M93 146V183H387V146"/></>}
 {index === 5 && <><path pathLength={1} d="M49 176H436M71 176V114M156 176V91M241 176V63M326 176V90M411 176V50M49 114L156 91L241 63L326 90L411 50"/><path className="hp-svg-secondary" pathLength={1} d="M49 138H436"/></>}
 {index === 6 && <><path pathLength={1} d="M58 42H169V184H58ZM85 57V168M113 57V168M141 57V168M169 112H253M245 104L253 112L245 120M253 42H424V184H253ZM271 80Q300 58 328 91T405 83M271 116Q316 139 351 111T405 125M271 153Q315 127 353 155T405 150"/></>}
 {index === 7 && <><path pathLength={1} d="M38 157Q91 112 139 150T241 153T343 144T443 154M101 134V58H198V138M293 134V58H390V138M113 81H185M305 81H377M198 97H293M241 97V176"/><circle cx="241" cy="176" r="12"/></>}
 </g><g className="hp-svg-labels">
 {index === 0 && <><text x="38" y="34">{t("ui_83795b6d537f")}</text><text x="260" y="214">{t("ui_284f3272ea8a")}</text><text x="8" y="214">{t("ui_115aa5137a9a")}</text></>}
 {index === 1 && <><text x="55" y="221">{t("ui_78e789d60524")}</text><text x="273" y="221">{t("ui_cf974dd3194f")}</text></>}
 {index === 2 && <><text x="45" y="59">{t("ui_e3a8ab44a02f")}</text><text x="187" y="59">{t("ui_ed6912ad70e7")}</text><text x="329" y="59">{t("ui_c4c92ee8b1c7")}</text></>}
 {index === 3 && <><text x="53" y="220">{t("ui_1981b2af9a64")}</text><text x="285" y="220">{t("ui_706c1ea9bb65")}</text></>}
 {index === 4 && <><text x="45" y="49">{t("ui_c4418db3b961")}</text><text x="192" y="49">{t("ui_2bf694a400f6")}</text><text x="339" y="49">{t("ui_6e63ccbceed8")}</text></>}
 {index === 5 && <><text x="49" y="211">{t("ui_cf974dd3194f")}</text><text x="291" y="211">{t("ui_e34562db7335")}</text></>}
 {index === 6 && <><text x="58" y="213">{t("ui_39258f0a6e8d")}</text><text x="253" y="213">{t("ui_a3cdc366f8c8")}</text></>}
 {index === 7 && <><text x="42" y="36">{t("ui_188506a491ad")}</text><text x="268" y="36">{t("ui_441be3eac662")}</text><text x="273" y="206">{t("ui_f7febf42e900")}</text></>}
 </g></svg><p className="hp-diagram-caption">{captions[index]}</p></div>;
}
