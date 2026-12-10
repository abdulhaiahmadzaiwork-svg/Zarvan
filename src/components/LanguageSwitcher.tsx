import {t} from '../i18n';
import { languages } from '../i18n';
export function LanguageSwitcher() { return <div className="language-switcher"><label htmlFor="site-language">{t("ui_89b86ab0e66f")}</label><select id="site-language" value="en" aria-describedby="translation-status" onChange={() => { }}>{languages.map(language => <option value={language.code} key={language.code} disabled={!language.approved}>{language.label}{language.approved ? '' : t('language_pending')}</option>)}</select><small id="translation-status">{t("ui_1c41605ee5c4")}</small></div>; }
