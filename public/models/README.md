# 3D 모델

## `dodeurim-cane.glb` (미포함)

이 저장소에는 지팡이 모델 파일이 포함되어 있지 않습니다.
파일이 없는 동안에는 씬이 동일한 재질 사양(화이트 알루미늄, metallic 0.95 /
roughness 0.32)으로 만든 절차적(procedural) 지팡이를 대신 렌더링합니다.

실제 모델을 적용하려면:

1. Draco 압축된 `dodeurim-cane.glb` 파일을 이 디렉터리에 넣습니다.
2. 환경 변수를 지정합니다.

   ```bash
   NEXT_PUBLIC_CANE_MODEL_URL=/models/dodeurim-cane.glb
   ```

모델 로딩에 실패해도(파일 누락, Draco 디코딩 실패 등) 에러 바운더리가
절차적 지팡이로 되돌리므로 페이지는 그대로 동작합니다.

> Draco 디코더는 기본적으로 `https://www.gstatic.com/draco/versioned/decoders/`
> 에서 받아옵니다. 외부 요청을 피하려면 디코더를 `public/` 에 두고
> `useGLTF.setDecoderPath()` 로 경로를 바꾸세요.
